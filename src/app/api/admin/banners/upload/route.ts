import { NextRequest, NextResponse } from 'next/server'

import { getApiAdmin } from '@/lib/auth/admin-api'
import { hasPermission, type Permission } from '@/lib/auth/permissions'
import { deleteImageKitFileIfUnused } from '@/lib/media/imagekit'

const MAX_FILE_SIZE = 10 * 1024 * 1024

const UPLOAD_PERMISSIONS: Permission[] = [
  'site.banners.create',
  'site.banners.edit',
  'site.attractions.create',
  'site.attractions.edit',
  'site.culturalGroups.create',
  'site.culturalGroups.edit',
  'site.events.create',
  'site.events.edit',
  'blog.articles.create',
  'blog.articles.edit'
]

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')

  return !origin || origin === request.nextUrl.origin
}

async function getUploaderAdmin() {
  const admin = await getApiAdmin()

  if (!admin) {
    return {
      admin: null,
      status: 401 as const,
      error: 'Não autorizado.'
    }
  }

  const canUpload = UPLOAD_PERMISSIONS.some(permission =>
    hasPermission(admin, permission)
  )

  if (!canUpload) {
    return {
      admin: null,
      status: 403 as const,
      error: 'Você não possui permissão para enviar arquivos.'
    }
  }

  return {
    admin,
    status: null,
    error: null
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Origem inválida.' }, { status: 403 })
  }

  const access = await getUploaderAdmin()

  if (!access.admin) {
    return NextResponse.json({ error: access.error }, { status: access.status })
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY

  if (!privateKey || !publicKey) {
    return NextResponse.json(
      { error: 'Configuração do ImageKit incompleta.' },
      { status: 500 }
    )
  }

  try {
    const incomingData = await request.formData()
    const file = incomingData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Nenhum arquivo foi enviado.' },
        { status: 400 }
      )
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'Envie um arquivo de imagem válido.' },
        { status: 400 }
      )
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'A imagem deve ter no máximo 10 MB.' },
        { status: 400 }
      )
    }

    const uploadData = new FormData()

    uploadData.append('file', file, file.name)
    uploadData.append('fileName', file.name)
    uploadData.append('folder', '/sfc/banners')
    uploadData.append('useUniqueFileName', 'true')

    const credentials = Buffer.from(`${privateKey}:`).toString('base64')

    const response = await fetch(
      'https://upload.imagekit.io/api/v1/files/upload',
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${credentials}`
        },
        body: uploadData,
        cache: 'no-store'
      }
    )

    const result = await response.json()

    if (!response.ok) {
      console.error('Erro retornado pelo ImageKit:', result)

      return NextResponse.json(
        { error: 'O ImageKit não conseguiu processar a imagem.' },
        { status: 502 }
      )
    }

    return NextResponse.json({
      image: {
        url: result.url,
        fileId: result.fileId,
        alt: file.name,
        width: result.width,
        height: result.height
      }
    })
  } catch (error) {
    console.error('Erro no upload do ImageKit:', error)

    return NextResponse.json(
      { error: 'Não foi possível enviar a imagem.' },
      { status: 500 }
    )
  }
}

/**
 * Limpa um upload que não chegou a ser associado a um conteúdo.
 * O serviço verifica novamente se o arquivo está em uso.
 */
export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Origem inválida.' }, { status: 403 })
  }

  const access = await getUploaderAdmin()

  if (!access.admin) {
    return NextResponse.json({ error: access.error }, { status: access.status })
  }

  try {
    const body = await request.json()
    const fileId = body?.fileId

    if (typeof fileId !== 'string' || !fileId.trim() || fileId.length > 512) {
      return NextResponse.json(
        { error: 'Identificador de arquivo inválido.' },
        { status: 400 }
      )
    }

    const result = await deleteImageKitFileIfUnused(fileId)

    return NextResponse.json({
      success: true,
      cleanup: result
    })
  } catch (error) {
    console.error('Erro ao limpar upload:', error)

    return NextResponse.json(
      { error: 'Não foi possível limpar o arquivo enviado.' },
      { status: 500 }
    )
  }
}
