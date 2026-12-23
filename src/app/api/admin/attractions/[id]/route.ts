import { NextRequest, NextResponse } from 'next/server'

import { getApiAdminAccess } from '@/lib/auth/admin-api'
import { adminDb } from '@/lib/firebase/firebase-admin'
import {
  deleteImageKitFileIfUnused,
  getMediaFileIds
} from '@/lib/media/imagekit'

interface RouteContext {
  params: Promise<{ id: string }>
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')

  if (!origin) return true

  return origin === new URL(request.url).origin
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json(
        { error: 'Origem da requisição inválida.' },
        { status: 403 }
      )
    }

    const access = await getApiAdminAccess('site.attractions.edit')

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      )
    }

    const admin = access.admin
    const { id } = await context.params
    const body = await request.json()

    const ref = adminDb.collection('attractions').doc(id)
    const snapshot = await ref.get()

    if (!snapshot.exists) {
      return NextResponse.json(
        { error: 'Atrativo não encontrado.' },
        { status: 404 }
      )
    }

    const current = snapshot.data()!

    const title = String(body.title ?? '').trim()
    const slug = String(body.slug ?? '').trim()
    const description = String(body.description ?? '').trim()
    const excerpt = String(body.excerpt ?? '').trim()

    if (!title || !slug || !description || !excerpt) {
      return NextResponse.json(
        { error: 'Preencha título, endereço, descrição e resumo.' },
        { status: 400 }
      )
    }

    if (!body.coverImage?.url || !body.coverImage?.fileId) {
      return NextResponse.json(
        { error: 'Selecione uma imagem de capa válida.' },
        { status: 400 }
      )
    }

    const duplicate = await adminDb
      .collection('attractions')
      .where('slug', '==', slug)
      .limit(2)
      .get()

    if (duplicate.docs.some(doc => doc.id !== id)) {
      return NextResponse.json(
        { error: 'Já existe outro atrativo com esse endereço.' },
        { status: 409 }
      )
    }

    const allowedStatuses = ['draft', 'published', 'archived']
    const status = allowedStatuses.includes(body.status) ? body.status : 'draft'

    const now = new Date().toISOString()

    const updated = {
      title,
      slug,
      description,
      excerpt,
      category: body.category ?? 'other',
      coverImage: {
        ...body.coverImage,
        alt: String(body.coverImage.alt ?? title)
      },
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      location: body.location ?? {},
      howToGetThere: body.howToGetThere ?? '',
      visitingInformation: body.visitingInformation ?? '',
      visitingStatus: body.visitingStatus ?? 'unconfirmed',
      recommendedDuration: body.recommendedDuration ?? '',
      accessibilityInformation: body.accessibilityInformation ?? '',
      contactInformation: body.contactInformation ?? '',
      status,
      featured: Boolean(body.featured),
      featuredOrder: Number(body.featuredOrder ?? 0),
      seo: body.seo ?? {},
      updatedAt: now,
      updatedBy: admin.uid,
      publishedAt: status === 'published' ? (current.publishedAt ?? now) : null
    }

    await ref.update(updated)

    const oldFileIds = getMediaFileIds({
      coverImage: current.coverImage,
      gallery: current.gallery
    })

    const newFileIds = new Set(
      getMediaFileIds({
        coverImage: updated.coverImage,
        gallery: updated.gallery
      })
    )

    for (const fileId of oldFileIds) {
      if (!newFileIds.has(fileId)) {
        await deleteImageKitFileIfUnused(fileId)
      }
    }

    return NextResponse.json({
      attraction: {
        id,
        ...updated
      }
    })
  } catch (error) {
    console.error('Erro ao atualizar atrativo:', error)

    return NextResponse.json(
      { error: 'Não foi possível atualizar o atrativo.' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json(
        { error: 'Origem da requisição inválida.' },
        { status: 403 }
      )
    }

    const access = await getApiAdminAccess('site.attractions.delete')

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      )
    }

    const { id } = await context.params
    const ref = adminDb.collection('attractions').doc(id)
    const snapshot = await ref.get()

    if (!snapshot.exists) {
      return NextResponse.json(
        { error: 'Atrativo não encontrado.' },
        { status: 404 }
      )
    }

    const attraction = snapshot.data()!

    await ref.delete()

    const fileIds = getMediaFileIds({
      coverImage: attraction.coverImage,
      gallery: attraction.gallery
    })

    for (const fileId of fileIds) {
      await deleteImageKitFileIfUnused(fileId)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao excluir atrativo:', error)

    return NextResponse.json(
      { error: 'Não foi possível excluir o atrativo.' },
      { status: 500 }
    )
  }
}
