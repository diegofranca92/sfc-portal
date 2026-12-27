import {
  buildContentAuditSnapshot,
  getContentStatusTransitionPermission,
  writeAdminAuditLog
} from '@/lib/audit/admin-audit'
import { getApiAdminAccess } from '@/lib/auth/admin-api'
import { hasPermission } from '@/lib/auth/permissions'
import { adminDb } from '@/lib/firebase/firebase-admin'
import type { PortalEvent } from '@/types/event'
import { NextRequest, NextResponse } from 'next/server'

const COLLECTION = 'events'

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
    !Array.isArray(event.occurrences) ||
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

export async function GET() {
  const access = await getApiAdminAccess('site.events.view')

  if (!access.authorized) {
    return NextResponse.json({ error: access.error }, { status: access.status })
  }

  try {
    const snapshot = await adminDb.collection(COLLECTION).get()

    const events = snapshot.docs
      .map(
        document =>
          ({
            ...document.data(),
            id: document.id
          }) as Partial<PortalEvent> & { id: string }
      )
      .sort(
        (a, b) => Number(a.featuredOrder ?? 0) - Number(b.featuredOrder ?? 0)
      )

    return NextResponse.json({ events })
  } catch {
    return NextResponse.json(
      { error: 'Não foi possível carregar os eventos.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Origem não autorizada.' },
      { status: 403 }
    )
  }

  const access = await getApiAdminAccess('site.events.create')

  if (!access.authorized) {
    return NextResponse.json({ error: access.error }, { status: access.status })
  }

  try {
    const admin = access.admin
    const body = (await request.json()) as Partial<PortalEvent>
    const event = normalizeEvent(body)

    const validationError = validateEvent(event)

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 })
    }

    const transitionPermission = getContentStatusTransitionPermission(
      'events',
      'draft',
      event.status
    )

    if (transitionPermission && !hasPermission(admin, transitionPermission)) {
      return NextResponse.json(
        { error: 'Você não possui permissão para publicar eventos.' },
        { status: 403 }
      )
    }

    const duplicate = await adminDb
      .collection(COLLECTION)
      .where('slug', '==', event.slug)
      .limit(1)
      .get()

    if (!duplicate.empty) {
      return NextResponse.json(
        { error: 'Já existe um evento com esse slug.' },
        { status: 409 }
      )
    }

    const now = new Date().toISOString()

    const payload = {
      ...event,
      createdAt: now,
      updatedAt: now,
      createdBy: admin.uid,
      updatedBy: admin.uid,
      publishedAt: event.status === 'published' ? now : null
    }

    const document = await adminDb.collection(COLLECTION).add(payload)

    const auditSnapshot = buildContentAuditSnapshot('event', payload)

    const auditCreated = await writeAdminAuditLog({
      actor: admin,
      action: 'content.created',
      targetType: 'event',
      targetId: document.id,
      targetName: event.title,
      description: `Criou o evento "${event.title}".`,
      after: auditSnapshot
    })

    let auditPublished = true

    if (event.status === 'published') {
      auditPublished = await writeAdminAuditLog({
        actor: admin,
        action: 'content.published',
        targetType: 'event',
        targetId: document.id,
        targetName: event.title,
        description: `Publicou o evento "${event.title}".`,
        after: auditSnapshot
      })
    }

    return NextResponse.json(
      {
        event: {
          ...payload,
          id: document.id
        },
        auditWarning: !auditCreated || !auditPublished
      },
      { status: 201 }
    )
  } catch {
    return NextResponse.json(
      { error: 'Não foi possível cadastrar o evento.' },
      { status: 500 }
    )
  }
}
