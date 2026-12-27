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
import type { PortalEvent } from '@/types/event'
import { NextRequest, NextResponse } from 'next/server'

const COLLECTION = 'events'

interface RouteParams {
  params: Promise<{ id: string }>
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  return !origin || origin === request.nextUrl.origin
}

function normalizeEvent(data: Partial<PortalEvent>) {
  return {
    title: data.title?.trim() ?? '',
    slug: data.slug?.trim() ?? '',
    description: data.description?.trim() ?? '',
    excerpt: data.excerpt?.trim() ?? '',
    category: data.category?.trim() ?? '',
    status: data.status ?? 'draft',
    featured: Boolean(data.featured),
    featuredOrder: Number(data.featuredOrder ?? 0),
    coverImage: data.coverImage,
    gallery: Array.isArray(data.gallery) ? data.gallery : [],
    organizer: data.organizer?.trim() ?? '',
    organizationContact: data.organizationContact?.trim() ?? '',
    occurrences: Array.isArray(data.occurrences) ? data.occurrences : [],
    registrationUrl: data.registrationUrl?.trim() ?? '',
    ticketInformation: data.ticketInformation?.trim() ?? '',
    accessibilityInformation: data.accessibilityInformation?.trim() ?? '',
    seo: data.seo ?? {}
  }
}

function validateEvent(event: ReturnType<typeof normalizeEvent>) {
  if (
    !event.title ||
    !event.slug ||
    !event.description ||
    !event.excerpt ||
    !event.category
  ) {
    return 'Preencha título, slug, descrição, resumo e categoria.'
  }

  if (!event.coverImage?.url || !event.coverImage?.fileId) {
    return 'Selecione uma imagem de capa.'
  }

  if (!['draft', 'published', 'archived'].includes(event.status)) {
    return 'Status inválido.'
  }

  if (
    event.occurrences.some(
      occurrence =>
        !occurrence.id ||
        !occurrence.startsAt ||
        !occurrence.location ||
        !['scheduled', 'cancelled', 'postponed'].includes(occurrence.status)
    )
  ) {
    return 'Verifique as ocorrências cadastradas.'
  }

  return null
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Origem não autorizada.' },
      { status: 403 }
    )
  }

  const access = await getApiAdminAccess('site.events.edit')

  if (!access.authorized) {
    return NextResponse.json({ error: access.error }, { status: access.status })
  }

  try {
    const admin = access.admin
    const { id } = await params
    const reference = adminDb.collection(COLLECTION).doc(id)
    const document = await reference.get()

    if (!document.exists) {
      return NextResponse.json(
        { error: 'Evento não encontrado.' },
        { status: 404 }
      )
    }

    const body = (await request.json()) as Partial<PortalEvent>
    const event = normalizeEvent(body)
    const validationError = validateEvent(event)

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 })
    }

    const duplicate = await adminDb
      .collection(COLLECTION)
      .where('slug', '==', event.slug)
      .get()

    if (duplicate.docs.some(item => item.id !== id)) {
      return NextResponse.json(
        { error: 'Já existe um evento com esse slug.' },
        { status: 409 }
      )
    }

    const previous = document.data() as PortalEvent

    const transitionPermission = getContentStatusTransitionPermission(
      'events',
      previous.status,
      event.status
    )

    if (transitionPermission && !hasPermission(admin, transitionPermission)) {
      return NextResponse.json(
        {
          error:
            event.status === 'published'
              ? 'Você não possui permissão para publicar eventos.'
              : 'Você não possui permissão para retirar eventos do ar.'
        },
        { status: 403 }
      )
    }

    const now = new Date().toISOString()

    const payload = {
      ...event,
      createdAt: previous.createdAt,
      createdBy: previous.createdBy,
      updatedAt: now,
      updatedBy: admin.uid,
      publishedAt:
        event.status === 'published' ? (previous.publishedAt ?? now) : null
    }

    await reference.update(payload)

    const beforeSnapshot = buildContentAuditSnapshot('event', previous)
    const afterSnapshot = buildContentAuditSnapshot('event', payload)

    const auditUpdated = await writeAdminAuditLog({
      actor: admin,
      action: 'content.updated',
      targetType: 'event',
      targetId: id,
      targetName: event.title,
      description: `Atualizou o evento "${event.title}".`,
      before: beforeSnapshot,
      after: afterSnapshot
    })

    let auditTransition = true

    if (previous.status !== event.status && event.status === 'published') {
      auditTransition = await writeAdminAuditLog({
        actor: admin,
        action: 'content.published',
        targetType: 'event',
        targetId: id,
        targetName: event.title,
        description: `Publicou o evento "${event.title}".`,
        before: beforeSnapshot,
        after: afterSnapshot
      })
    } else if (
      previous.status === 'published' &&
      event.status !== 'published'
    ) {
      auditTransition = await writeAdminAuditLog({
        actor: admin,
        action: 'content.unpublished',
        targetType: 'event',
        targetId: id,
        targetName: event.title,
        description: `Retirou o evento "${event.title}" do ar.`,
        before: beforeSnapshot,
        after: afterSnapshot
      })
    }

    const oldFileIds = new Set(
      getMediaFileIds({
        coverImage: previous.coverImage,
        gallery: previous.gallery
      })
    )

    const newFileIds = new Set(
      getMediaFileIds({
        coverImage: payload.coverImage,
        gallery: payload.gallery
      })
    )

    await Promise.all(
      [...oldFileIds]
        .filter(fileId => !newFileIds.has(fileId))
        .map(fileId => deleteImageKitFileIfUnused(fileId))
    )

    return NextResponse.json({
      event: {
        ...payload,
        id
      },
      auditWarning: !auditUpdated || !auditTransition
    })
  } catch {
    return NextResponse.json(
      { error: 'Não foi possível atualizar o evento.' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Origem não autorizada.' },
      { status: 403 }
    )
  }

  const access = await getApiAdminAccess('site.events.delete')

  if (!access.authorized) {
    return NextResponse.json({ error: access.error }, { status: access.status })
  }

  try {
    const admin = access.admin
    const { id } = await params
    const reference = adminDb.collection(COLLECTION).doc(id)
    const document = await reference.get()

    if (!document.exists) {
      return NextResponse.json(
        { error: 'Evento não encontrado.' },
        { status: 404 }
      )
    }

    const event = document.data() as PortalEvent
    const auditSnapshot = buildContentAuditSnapshot('event', event)

    await reference.delete()

    const auditOk = await writeAdminAuditLog({
      actor: admin,
      action: 'content.deleted',
      targetType: 'event',
      targetId: id,
      targetName: event.title,
      description: `Excluiu o evento "${event.title}".`,
      before: auditSnapshot
    })

    const fileIds = getMediaFileIds({
      coverImage: event.coverImage,
      gallery: event.gallery
    })

    await Promise.all(fileIds.map(fileId => deleteImageKitFileIfUnused(fileId)))

    return NextResponse.json({
      success: true,
      auditWarning: !auditOk
    })
  } catch {
    return NextResponse.json(
      { error: 'Não foi possível excluir o evento.' },
      { status: 500 }
    )
  }
}
