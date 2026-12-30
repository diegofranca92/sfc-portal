import { NextResponse } from 'next/server'

import { adminDb } from '@/lib/firebase/firebase-admin'

type GuideDocument = Record<string, unknown> & {
  id: string
  title?: string
  slug?: string
  status?: string
  order?: number
  categoryId?: string
  categorySlug?: string
  categoryName?: string
  startsAt?: string
  endsAt?: string
}

function serializeValue(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value
  }

  if (value instanceof Date) {
    return value.toISOString()
  }

  if (Array.isArray(value)) {
    return value.map(serializeValue)
  }

  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    return value.toDate().toISOString()
  }

  if (typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, serializeValue(item)])
    )
  }

  return value
}

function sortRecords(records: GuideDocument[]) {
  return records.sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0))
}

async function getPublishedCollection(
  collection: string
): Promise<GuideDocument[]> {
  const snapshot = await adminDb
    .collection(collection)
    .where('status', '==', 'published')
    .get()

  return snapshot.docs.map(document => ({
    id: document.id,
    ...(serializeValue(document.data()) as Record<string, unknown>)
  })) as GuideDocument[]
}

function enrichCategory(
  record: GuideDocument,
  categoryMap: Map<string, GuideDocument>
): GuideDocument {
  const categoryId =
    typeof record.categoryId === 'string' ? record.categoryId : ''

  const category = categoryMap.get(categoryId)

  return {
    ...record,

    categoryId: categoryId || undefined,

    categorySlug:
      typeof category?.slug === 'string'
        ? category.slug
        : typeof record.categorySlug === 'string'
          ? record.categorySlug
          : '',

    categoryName:
      typeof category?.title === 'string'
        ? category.title
        : typeof record.categoryName === 'string'
          ? record.categoryName
          : ''
  }
}

function enrichNewsSources(
  sources: GuideDocument[],
  newsCategory?: GuideDocument
): GuideDocument[] {
  return sources.map(source => ({
    ...source,

    // Os canais de informação pertencem à categoria Notícias.
    // Preserva uma associação explícita quando ela já existe.
    categoryId:
      typeof source.categoryId === 'string' && source.categoryId.trim()
        ? source.categoryId
        : newsCategory?.id,

    categorySlug:
      typeof source.categorySlug === 'string' && source.categorySlug.trim()
        ? source.categorySlug
        : typeof newsCategory?.slug === 'string'
          ? newsCategory.slug
          : 'noticias',

    categoryName:
      typeof source.categoryName === 'string' && source.categoryName.trim()
        ? source.categoryName
        : typeof newsCategory?.title === 'string'
          ? newsCategory.title
          : 'Notícias'
  }))
}

function isAlertActive(alert: GuideDocument, now: number) {
  const start = alert.startsAt ? new Date(alert.startsAt).getTime() : 0

  const end = alert.endsAt ? new Date(alert.endsAt).getTime() : Infinity

  const validStart = Number.isFinite(start) ? start : 0

  const validEnd = Number.isFinite(end) ? end : Infinity

  return validStart <= now && validEnd >= now
}

export async function GET() {
  try {
    const [categories, services, transport, sources, alerts] =
      await Promise.all([
        getPublishedCollection('residentGuideCategories'),
        getPublishedCollection('residentGuideServices'),
        getPublishedCollection('residentGuideTransport'),
        getPublishedCollection('residentGuideSources'),
        getPublishedCollection('residentGuideAlerts')
      ])

    const orderedCategories = sortRecords(categories)

    const categoryMap = new Map(
      orderedCategories.map(category => [category.id, category])
    )

    const newsCategory = orderedCategories.find(
      category => category.slug === 'noticias'
    )

    const enrichedServices = services.map(service =>
      enrichCategory(service, categoryMap)
    )

    const enrichedSources = enrichNewsSources(sources, newsCategory)

    const now = Date.now()

    const activeAlerts = sortRecords(alerts).filter(alert =>
      isAlertActive(alert, now)
    )

    return NextResponse.json(
      {
        categories: orderedCategories,
        services: sortRecords(enrichedServices),
        transport: sortRecords(transport),
        sources: sortRecords(enrichedSources),
        alerts: activeAlerts
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0'
        }
      }
    )
  } catch (error) {
    console.error('Erro ao carregar Guia do Morador público:', error)

    return NextResponse.json(
      {
        error: 'Não foi possível carregar o Guia do Morador.'
      },
      {
        status: 500,
        headers: {
          'Cache-Control': 'no-store'
        }
      }
    )
  }
}
