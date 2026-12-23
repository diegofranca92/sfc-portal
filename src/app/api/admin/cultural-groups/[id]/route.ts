import { NextRequest, NextResponse } from 'next/server'

import {
  buildContentAuditSnapshot,
  getContentStatusTransitionPermission,
  writeAdminAuditLog
} from '@/lib/audit/admin-audit'
import { getApiAdminAccess } from '@/lib/auth/admin-api'
import { hasPermission } from '@/lib/auth/permissions'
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
  return !origin || origin === new URL(request.url).origin
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json(
        { error: 'Origem da requisição inválida.' },
        { status: 403 }
      )
    }

    const access = await getApiAdminAccess('site.culturalGroups.edit')

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      )
    }

    const admin = access.admin
    const { id } = await context.params
    const body = await request.json()

    const ref = adminDb.collection('cultural-groups').doc(id)
    const snapshot = await ref.get()

    if (!snapshot.exists) {
      return NextResponse.json(
        { error: 'Grupo cultural não encontrado.' },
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
      .collection('cultural-groups')
      .where('slug', '==', slug)
      .limit(2)
      .get()

    if (duplicate.docs.some(doc => doc.id !== id)) {
      return NextResponse.json(
        { error: 'Já existe outro grupo cultural com esse endereço.' },
        { status: 409 }
      )
    }

    const allowedStatuses = ['draft', 'published', 'archived']
    const status = allowedStatuses.includes(body.status) ? body.status : 'draft'

    const transitionPermission = getContentStatusTransitionPermission(
      'culturalGroups',
      current.status,
      status
    )

    if (transitionPermission && !hasPermission(admin, transitionPermission)) {
      return NextResponse.json(
        {
          error:
            status === 'published'
              ? 'Você não possui permissão para publicar grupos culturais.'
              : 'Você não possui permissão para retirar grupos culturais do ar.'
        },
        { status: 403 }
      )
    }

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
      updatedAt: now,
      updatedBy: admin.uid,
      publishedAt: status === 'published' ? (current.publishedAt ?? now) : null
    }

    await ref.update(updated)

    const beforeSnapshot = buildContentAuditSnapshot('cultural-group', current)
    const afterSnapshot = buildContentAuditSnapshot('cultural-group', updated)

    const auditUpdated = await writeAdminAuditLog({
      actor: admin,
      action: 'content.updated',
      targetType: 'cultural-group',
      targetId: id,
      targetName: title,
      description: `Atualizou o grupo cultural "${title}".`,
      before: beforeSnapshot,
      after: afterSnapshot
    })

    let auditTransition = true

    if (current.status !== status && status === 'published') {
      auditTransition = await writeAdminAuditLog({
        actor: admin,
        action: 'content.published',
        targetType: 'cultural-group',
        targetId: id,
        targetName: title,
        description: `Publicou o grupo cultural "${title}".`,
        before: beforeSnapshot,
        after: afterSnapshot
      })
    } else if (current.status === 'published' && status !== 'published') {
      auditTransition = await writeAdminAuditLog({
        actor: admin,
        action: 'content.unpublished',
        targetType: 'cultural-group',
        targetId: id,
        targetName: title,
        description: `Retirou o grupo cultural "${title}" do ar.`,
        before: beforeSnapshot,
        after: afterSnapshot
      })
    }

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
      group: {
        id,
        ...updated
      },
      auditWarning: !auditUpdated || !auditTransition
    })
  } catch (error) {
    console.error('Erro ao atualizar grupo cultural:', error)

    return NextResponse.json(
      { error: 'Não foi possível atualizar o grupo cultural.' },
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

    const access = await getApiAdminAccess('site.culturalGroups.delete')

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      )
    }

    const admin = access.admin
    const { id } = await context.params
    const ref = adminDb.collection('cultural-groups').doc(id)
    const snapshot = await ref.get()

    if (!snapshot.exists) {
      return NextResponse.json(
        { error: 'Grupo cultural não encontrado.' },
        { status: 404 }
      )
    }

    const group = snapshot.data()!
    const auditSnapshot = buildContentAuditSnapshot('cultural-group', group)

    await ref.delete()

    const auditOk = await writeAdminAuditLog({
      actor: admin,
      action: 'content.deleted',
      targetType: 'cultural-group',
      targetId: id,
      targetName: String(group.title ?? ''),
      description: `Excluiu o grupo cultural "${String(group.title ?? id)}".`,
      before: auditSnapshot
    })

    const fileIds = getMediaFileIds({
      coverImage: group.coverImage,
      gallery: group.gallery
    })

    for (const fileId of fileIds) {
      await deleteImageKitFileIfUnused(fileId)
    }

    return NextResponse.json({
      success: true,
      auditWarning: !auditOk
    })
  } catch (error) {
    console.error('Erro ao excluir grupo cultural:', error)

    return NextResponse.json(
      { error: 'Não foi possível excluir o grupo cultural.' },
      { status: 500 }
    )
  }
}
