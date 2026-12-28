import { NextRequest, NextResponse } from 'next/server'

import { getApiAdminAccess } from '@/lib/auth/admin-api'
import { hasPermission } from '@/lib/auth/permissions'
import { deleteImageKitFileIfUnused } from '@/lib/media/imagekit'

const IMAGEKIT_UPLOAD_URL = 'https://upload.imagekit.io/api/v1/files/upload'
const BLOG_IMAGE_FOLDER = '/sfc/blog/content'
const MAX_FILE_SIZE = 10 * 1024 * 1024

function getPrivateKey() {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY

  if (!privateKey) {
    throw new Error('IMAGEKIT_PRIVATE_KEY não configurada.')
  }

  return privateKey
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')

  return !origin || origin === request.nextUrl.origin
}

function canManageArticleImages(admin: {
  isOwner: boolean
  permissions: string[]
}) {
  return (
    hasPermission(admin as never, 'blog.articles.create') ||
    hasPermission(admin as never, 'blog.articles.edit')
  )
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Origem não autorizada.' },
      { status: 403 },
    )
  }

  const access = await getApiAdminAccess()

  if (!access.authorized) {
    return NextResponse.json(
      { error: access.error },
      { status: access.status },
    )
  }

  if (!canManageArticleImages(access.admin)) {
    return NextResponse.json(
      { error: 'Você não possui permissão para enviar imagens ao Blog.' },
      { status: 403 },
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Nenhuma imagem foi enviada.' },
        { status: 400 },
      )
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'O arquivo enviado não é uma imagem válida.' },
        { status: 400 },
      )
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'A imagem deve ter no máximo 10 MB.' },
        { status: 400 },
      )
    }

    const imagekitForm = new FormData()

    imagekitForm.append('file', file, file.name)
    imagekitForm.append(
      'fileName',
      file.name.replace(/[^\w.-]/g, '-'),
    )
    imagekitForm.append('folder', BLOG_IMAGE_FOLDER)
    imagekitForm.append('useUniqueFileName', 'true')

    const credentials = Buffer
      .from(`${getPrivateKey()}:`)
      .toString('base64')

    const uploadResponse = await fetch(IMAGEKIT_UPLOAD_URL, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
      },
      body: imagekitForm,
      cache: 'no-store',
    })

    const uploaded = await uploadResponse.json()

    if (!uploadResponse.ok) {
      console.error('[BLOG IMAGEKIT UPLOAD]', uploaded)

      return NextResponse.json(
        {
          error:
            uploaded?.message ??
            'O ImageKit não conseguiu processar a imagem.',
        },
        { status: 502 },
      )
    }

    if (!uploaded.fileId || !uploaded.url) {
      return NextResponse.json(
        { error: 'O ImageKit retornou dados incompletos da imagem.' },
        { status: 502 },
      )
    }

    return NextResponse.json({
      image: {
        url: uploaded.url,
        fileId: uploaded.fileId,
        alt: file.name,
        width: uploaded.width ?? null,
        height: uploaded.height ?? null,
      },
    })
  } catch (error) {
    console.error('[BLOG IMAGEKIT UPLOAD]', error)

    return NextResponse.json(
      { error: 'Não foi possível enviar a imagem.' },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Origem não autorizada.' },
      { status: 403 },
    )
  }

  const access = await getApiAdminAccess()

  if (!access.authorized) {
    return NextResponse.json(
      { error: access.error },
      { status: access.status },
    )
  }

  if (!canManageArticleImages(access.admin)) {
    return NextResponse.json(
      { error: 'Você não possui permissão para remover imagens do Blog.' },
      { status: 403 },
    )
  }

  try {
    const body = await request.json()
    const fileId = String(body.fileId ?? '').trim()

    if (!fileId) {
      return NextResponse.json(
        { error: 'fileId não informado.' },
        { status: 400 },
      )
    }

    const result = await deleteImageKitFileIfUnused(fileId)

    return NextResponse.json({
      success: true,
      ...result,
      message: result.inUse
        ? 'A imagem continua sendo utilizada por um conteúdo salvo e foi preservada.'
        : 'Imagem removida do ImageKit.',
    })
  } catch (error) {
    console.error('[BLOG IMAGEKIT DELETE]', error)

    return NextResponse.json(
      { error: 'Não foi possível remover a imagem.' },
      { status: 500 },
    )
  }
}