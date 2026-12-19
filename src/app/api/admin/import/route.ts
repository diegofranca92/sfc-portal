import { NextRequest, NextResponse } from 'next/server'

import { getApiAdmin } from '@/lib/auth/admin-api'
import { adminDb } from '@/lib/firebase/firebase-admin'

type ImportCollection = 'attractions' | 'cultural-groups' | 'events'
type ImportAction = 'preview' | 'import'

interface ImportRecord {
  title?: string
  slug?: string
  description?: string
  excerpt?: string
  category?: string
  coverImage?: unknown
  gallery?: unknown
  occurrences?: unknown
  [key: string]: unknown
}

interface ImportPayload {
  collection?: ImportCollection
  records?: ImportRecord[]
  action?: ImportAction
}

interface ImportItem {
  collection: ImportCollection
  title: string
  slug: string
  status: 'ready' | 'duplicate' | 'invalid'
  reason?: string
}

const COLLECTIONS: ImportCollection[] = [
  'attractions',
  'cultural-groups',
  'events'
]

const BATCH_LIMIT = 450

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin')

  return !origin || origin === request.nextUrl.origin
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isValidMediaAsset(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false
  }

  const media = value as Record<string, unknown>

  return (
    typeof media.url === 'string' &&
    typeof media.fileId === 'string' &&
    typeof media.alt === 'string'
  )
}

function isValidOccurrence(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false
  }

  const occurrence = value as Record<string, unknown>

  const validStatus = ['scheduled', 'cancelled', 'postponed'].includes(
    String(occurrence.status)
  )

  const validDate =
    isNonEmptyString(occurrence.startsAt) &&
    !Number.isNaN(Date.parse(occurrence.startsAt))

  return (
    isNonEmptyString(occurrence.id) &&
    validDate &&
    isNonEmptyString(occurrence.location) &&
    validStatus
  )
}

function validateBaseRecord(record: ImportRecord): string | null {
  if (!isNonEmptyString(record.title)) {
    return 'O título é obrigatório.'
  }

  if (!isNonEmptyString(record.slug)) {
    return 'O slug é obrigatório.'
  }

  if (!isNonEmptyString(record.description)) {
    return 'A descrição é obrigatória.'
  }

  if (!isNonEmptyString(record.excerpt)) {
    return 'O resumo é obrigatório.'
  }

  if (!isNonEmptyString(record.category)) {
    return 'A categoria é obrigatória.'
  }

  return null
}

function validateEventRecord(record: ImportRecord): string | null {
  const baseError = validateBaseRecord(record)

  if (baseError) return baseError

  if (!Array.isArray(record.occurrences)) {
    return 'O campo occurrences precisa ser um array.'
  }

  const invalidOccurrenceIndex = record.occurrences.findIndex(
    occurrence => !isValidOccurrence(occurrence)
  )

  if (invalidOccurrenceIndex >= 0) {
    return `A ocorrência ${invalidOccurrenceIndex + 1} possui dados inválidos.`
  }

  if (
    record.coverImage !== undefined &&
    !isValidMediaAsset(record.coverImage)
  ) {
    return 'O campo coverImage possui um formato inválido.'
  }

  if (
    record.gallery !== undefined &&
    (!Array.isArray(record.gallery) || !record.gallery.every(isValidMediaAsset))
  ) {
    return 'O campo gallery precisa conter apenas imagens válidas.'
  }

  return null
}

function validateRecord(
  record: ImportRecord,
  collection: ImportCollection
): string | null {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return 'O registro precisa ser um objeto válido.'
  }

  if (collection === 'events') {
    return validateEventRecord(record)
  }

  return validateBaseRecord(record)
}

function normalizeMediaAsset(
  value: unknown,
  title: string
): Record<string, unknown> {
  if (isValidMediaAsset(value)) {
    return value as Record<string, unknown>
  }

  return {
    url: '',
    fileId: '',
    alt: `Imagem pendente para ${title}`
  }
}

function normalizeRecord(
  record: ImportRecord,
  uid: string,
  now: string,
  collection: ImportCollection
): Record<string, unknown> {
  const {
    id: _id,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    createdBy: _createdBy,
    updatedBy: _updatedBy,
    publishedAt: _publishedAt,
    status: _status,
    ...content
  } = record

  const title = String(record.title).trim()

  const normalized: Record<string, unknown> = {
    ...content,
    title,
    slug: String(record.slug).trim(),
    description: String(record.description).trim(),
    excerpt: String(record.excerpt).trim(),
    category: String(record.category).trim(),
    status: 'draft',
    featured: Boolean(record.featured),
    featuredOrder:
      typeof record.featuredOrder === 'number' &&
      Number.isFinite(record.featuredOrder)
        ? record.featuredOrder
        : 0,
    coverImage: normalizeMediaAsset(record.coverImage, title),
    gallery: Array.isArray(record.gallery) ? record.gallery : [],
    createdAt: now,
    updatedAt: now,
    createdBy: uid,
    updatedBy: uid
  }

  if (collection === 'events') {
    normalized.occurrences = Array.isArray(record.occurrences)
      ? record.occurrences
      : []

    normalized.organizer = isNonEmptyString(record.organizer)
      ? record.organizer.trim()
      : ''

    normalized.organizationContact = isNonEmptyString(
      record.organizationContact
    )
      ? record.organizationContact.trim()
      : ''

    normalized.registrationUrl = isNonEmptyString(record.registrationUrl)
      ? record.registrationUrl.trim()
      : ''

    normalized.ticketInformation = isNonEmptyString(record.ticketInformation)
      ? record.ticketInformation.trim()
      : ''

    normalized.accessibilityInformation = isNonEmptyString(
      record.accessibilityInformation
    )
      ? record.accessibilityInformation.trim()
      : ''
  }

  return normalized
}

async function getExistingSlugs(
  collection: ImportCollection
): Promise<Set<string>> {
  const snapshot = await adminDb.collection(collection).get()

  return new Set(
    snapshot.docs
      .map(doc => doc.data().slug)
      .filter((slug): slug is string => typeof slug === 'string')
  )
}

function getImportItems(
  records: ImportRecord[],
  collection: ImportCollection
): ImportItem[] {
  return records.map(record => {
    const title = isNonEmptyString(record?.title)
      ? record.title.trim()
      : 'Registro sem título'

    const slug = isNonEmptyString(record?.slug) ? record.slug.trim() : ''

    const reason = validateRecord(record, collection)

    if (reason) {
      return {
        collection,
        title,
        slug,
        status: 'invalid',
        reason
      }
    }

    return {
      collection,
      title,
      slug,
      status: 'ready'
    }
  })
}

function isValidCollection(value: unknown): value is ImportCollection {
  return (
    typeof value === 'string' && COLLECTIONS.includes(value as ImportCollection)
  )
}

function getSummary(items: ImportItem[]) {
  return {
    total: items.length,
    ready: items.filter(item => item.status === 'ready').length,
    duplicates: items.filter(item => item.status === 'duplicate').length,
    invalid: items.filter(item => item.status === 'invalid').length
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

    const auth = await getApiAdmin()

    if (!auth) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
    }

    const body = (await request.json()) as ImportPayload

    if (!body.action || !['preview', 'import'].includes(body.action)) {
      return NextResponse.json(
        { error: 'Ação de importação inválida.' },
        { status: 400 }
      )
    }

    if (!isValidCollection(body.collection)) {
      return NextResponse.json(
        { error: 'Selecione uma coleção válida para importar.' },
        { status: 400 }
      )
    }

    if (!Array.isArray(body.records)) {
      return NextResponse.json(
        { error: 'O arquivo precisa conter um array de registros.' },
        { status: 400 }
      )
    }

    if (body.records.length === 0) {
      return NextResponse.json(
        { error: 'O arquivo não contém registros para importar.' },
        { status: 400 }
      )
    }

    const collection = body.collection
    const records = body.records

    const items = getImportItems(records, collection)
    const existingSlugs = await getExistingSlugs(collection)
    const importedSlugs = new Set<string>()

    const analyzedItems = items.map(item => {
      if (item.status === 'invalid') {
        return item
      }

      if (existingSlugs.has(item.slug)) {
        return {
          ...item,
          status: 'duplicate' as const,
          reason: 'Este slug já existe no Firestore.'
        }
      }

      if (importedSlugs.has(item.slug)) {
        return {
          ...item,
          status: 'duplicate' as const,
          reason: 'Este slug aparece mais de uma vez no JSON.'
        }
      }

      importedSlugs.add(item.slug)

      return item
    })

    const summary = getSummary(analyzedItems)

    if (body.action === 'preview') {
      return NextResponse.json({
        success: true,
        collection,
        summary,
        items: analyzedItems
      })
    }

    if (summary.ready === 0) {
      return NextResponse.json(
        {
          error: 'Não há registros válidos disponíveis para importar.',
          summary,
          items: analyzedItems
        },
        { status: 400 }
      )
    }

    const now = new Date().toISOString()

    let batch = adminDb.batch()
    let batchCount = 0
    let imported = 0

    const readySlugs = new Set(
      analyzedItems
        .filter(item => item.status === 'ready')
        .map(item => item.slug)
    )

    for (const record of records) {
      const slug = isNonEmptyString(record.slug) ? record.slug.trim() : ''

      if (!readySlugs.has(slug)) {
        continue
      }

      const ref = adminDb.collection(collection).doc()
      const data = normalizeRecord(record, auth.uid, now, collection)

      batch.set(ref, data)

      batchCount += 1
      imported += 1

      readySlugs.delete(slug)

      if (batchCount >= BATCH_LIMIT) {
        await batch.commit()

        batch = adminDb.batch()
        batchCount = 0
      }
    }

    if (batchCount > 0) {
      await batch.commit()
    }

    return NextResponse.json({
      success: true,
      collection,
      imported,
      skipped: summary.total - imported,
      summary,
      message: `${imported} registros importados com sucesso.`
    })
  } catch (error) {
    console.error('Erro na importação de conteúdo:', error)

    return NextResponse.json(
      { error: 'Não foi possível processar a importação.' },
      { status: 500 }
    )
  }
}
