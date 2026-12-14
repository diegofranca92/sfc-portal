import { getApiAdmin } from '@/lib/auth/admin-api'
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
  const auth = await getApiAdmin()

  if (!auth) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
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

  const auth = await getApiAdmin()

  if (!auth) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  try {
    const body = (await request.json()) as Partial<PortalEvent>
    const event = normalizeEvent(body)
    const validationError = validateEvent(event)

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 })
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
      createdBy: auth.uid,
      updatedBy: auth.uid,
      publishedAt: event.status === 'published' ? now : null
    }

    const document = await adminDb.collection(COLLECTION).add(payload)

    return NextResponse.json(
      {
        event: {
          ...payload,
          id: document.id
        }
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
