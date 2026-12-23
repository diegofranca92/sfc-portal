import { NextRequest, NextResponse } from 'next/server'

import {
  buildContentAuditSnapshot,
  getContentStatusTransitionPermission,
  writeAdminAuditLog
} from '@/lib/audit/admin-audit'
import { getApiAdminAccess } from '@/lib/auth/admin-api'
import { hasPermission } from '@/lib/auth/permissions'
import { adminDb } from '@/lib/firebase/firebase-admin'

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  return !origin || origin === new URL(request.url).origin
}

type AttractionRecord = {
  id: string
  featuredOrder?: number
  [key: string]: unknown
}

export async function GET() {
  try {
    const access = await getApiAdminAccess('site.attractions.view')

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      )
    }

    const snapshot = await adminDb.collection('attractions').get()

    const attractions: AttractionRecord[] = snapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id
    }))

    attractions.sort(
      (a, b) => Number(a.featuredOrder ?? 0) - Number(b.featuredOrder ?? 0)
    )

    return NextResponse.json({ attractions })
  } catch (error) {
    console.error('Erro ao listar atrativos:', error)

    return NextResponse.json(
      { error: 'Não foi possível carregar os atrativos.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json(
        { error: 'Origem da requisição inválida.' },
        { status: 403 }
      )
    }

    const access = await getApiAdminAccess('site.attractions.create')

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      )
    }

    const admin = access.admin
    const body = await request.json()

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

    const existingSlug = await adminDb
      .collection('attractions')
      .where('slug', '==', slug)
      .limit(1)
      .get()

    if (!existingSlug.empty) {
      return NextResponse.json(
        { error: 'Já existe um atrativo com esse endereço.' },
        { status: 409 }
      )
    }

    const allowedStatuses = ['draft', 'published', 'archived']
    const status = allowedStatuses.includes(body.status) ? body.status : 'draft'

    const transitionPermission = getContentStatusTransitionPermission(
      'attractions',
      'draft',
      status
    )

    if (transitionPermission && !hasPermission(admin, transitionPermission)) {
      return NextResponse.json(
        { error: 'Você não possui permissão para publicar atrativos.' },
        { status: 403 }
      )
    }

    const now = new Date().toISOString()

    const attraction = {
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
      createdAt: now,
      updatedAt: now,
      createdBy: admin.uid,
      updatedBy: admin.uid,
      publishedAt: status === 'published' ? now : null
    }

    const ref = await adminDb.collection('attractions').add(attraction)

    const auditSnapshot = buildContentAuditSnapshot('attraction', attraction)

    const auditCreated = await writeAdminAuditLog({
      actor: admin,
      action: 'content.created',
      targetType: 'attraction',
      targetId: ref.id,
      targetName: title,
      description: `Criou o atrativo "${title}".`,
      after: auditSnapshot
    })

    let auditPublished = true

    if (status === 'published') {
      auditPublished = await writeAdminAuditLog({
        actor: admin,
        action: 'content.published',
        targetType: 'attraction',
        targetId: ref.id,
        targetName: title,
        description: `Publicou o atrativo "${title}".`,
        after: auditSnapshot
      })
    }

    return NextResponse.json(
      {
        attraction: {
          id: ref.id,
          ...attraction
        },
        auditWarning: !auditCreated || !auditPublished
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Erro ao cadastrar atrativo:', error)

    return NextResponse.json(
      { error: 'Não foi possível cadastrar o atrativo.' },
      { status: 500 }
    )
  }
}
