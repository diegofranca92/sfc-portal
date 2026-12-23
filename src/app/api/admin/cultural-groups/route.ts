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

export async function GET() {
  try {
    const access = await getApiAdminAccess('site.culturalGroups.view')

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      )
    }

    const snapshot = await adminDb.collection('cultural-groups').get()

    const groups: Array<{
      id: string
      featuredOrder?: number | string
    }> = snapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id
    }))

    groups.sort(
      (a, b) => Number(a.featuredOrder ?? 0) - Number(b.featuredOrder ?? 0)
    )

    return NextResponse.json({ groups })
  } catch (error) {
    console.error('Erro ao listar grupos culturais:', error)

    return NextResponse.json(
      { error: 'Não foi possível carregar os grupos culturais.' },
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

    const access = await getApiAdminAccess('site.culturalGroups.create')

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
      .collection('cultural-groups')
      .where('slug', '==', slug)
      .limit(1)
      .get()

    if (!existingSlug.empty) {
      return NextResponse.json(
        { error: 'Já existe um grupo cultural com esse endereço.' },
        { status: 409 }
      )
    }

    const allowedStatuses = ['draft', 'published', 'archived']
    const status = allowedStatuses.includes(body.status) ? body.status : 'draft'

    const transitionPermission = getContentStatusTransitionPermission(
      'culturalGroups',
      'draft',
      status
    )

    if (transitionPermission && !hasPermission(admin, transitionPermission)) {
      return NextResponse.json(
        {
          error: 'Você não possui permissão para publicar grupos culturais.'
        },
        { status: 403 }
      )
    }

    const now = new Date().toISOString()

    const group = {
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
      history: String(body.history ?? ''),
      activities: Array.isArray(body.activities)
        ? body.activities
            .map((value: unknown) => String(value).trim())
            .filter(Boolean)
        : [],
      neighborhood: String(body.neighborhood ?? '').trim(),
      contact: {
        name: String(body.contact?.name ?? '').trim(),
        phone: String(body.contact?.phone ?? '').trim(),
        email: String(body.contact?.email ?? '').trim(),
        instagram: String(body.contact?.instagram ?? '').trim(),
        website: String(body.contact?.website ?? '').trim()
      },
      foundedAt: String(body.foundedAt ?? '').trim(),
      socialLinks: {
        instagram: String(body.socialLinks?.instagram ?? '').trim(),
        facebook: String(body.socialLinks?.facebook ?? '').trim(),
        youtube: String(body.socialLinks?.youtube ?? '').trim(),
        website: String(body.socialLinks?.website ?? '').trim()
      },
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

    const ref = await adminDb.collection('cultural-groups').add(group)

    const auditSnapshot = buildContentAuditSnapshot('cultural-group', group)

    const auditCreated = await writeAdminAuditLog({
      actor: admin,
      action: 'content.created',
      targetType: 'cultural-group',
      targetId: ref.id,
      targetName: title,
      description: `Criou o grupo cultural "${title}".`,
      after: auditSnapshot
    })

    let auditPublished = true

    if (status === 'published') {
      auditPublished = await writeAdminAuditLog({
        actor: admin,
        action: 'content.published',
        targetType: 'cultural-group',
        targetId: ref.id,
        targetName: title,
        description: `Publicou o grupo cultural "${title}".`,
        after: auditSnapshot
      })
    }

    return NextResponse.json(
      {
        group: {
          id: ref.id,
          ...group
        },
        auditWarning: !auditCreated || !auditPublished
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Erro ao cadastrar grupo cultural:', error)

    return NextResponse.json(
      { error: 'Não foi possível cadastrar o grupo cultural.' },
      { status: 500 }
    )
  }
}
