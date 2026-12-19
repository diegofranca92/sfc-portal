import { NextRequest, NextResponse } from 'next/server'

import { getApiAdmin } from '@/lib/auth/admin-api'
import { adminDb } from '@/lib/firebase/firebase-admin'

type ImportCollection = 'attractions' | 'cultural-groups'

interface ImportRecord {
  title?: string
  slug?: string
  description?: string
  excerpt?: string
  category?: string
  [key: string]: unknown
}

interface ImportPayload {
  metadata?: Record<string, unknown>
  attractions?: ImportRecord[]
  culturalGroups?: ImportRecord[]
}

interface ImportItem {
  collection: ImportCollection
  title: string
  slug: string
  status: 'ready' | 'duplicate' | 'invalid'
  reason?: string
}

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin')

  return !origin || origin === request.nextUrl.origin
}

function isValidRecord(record: ImportRecord): boolean {
  return Boolean(
    typeof record.title === 'string' &&
    record.title.trim() &&
    typeof record.slug === 'string' &&
    record.slug.trim() &&
    typeof record.description === 'string' &&
    record.description.trim() &&
    typeof record.excerpt === 'string' &&
    record.excerpt.trim() &&
    typeof record.category === 'string' &&
    record.category.trim()
  )
}

function normalizeRecord(record: ImportRecord, uid: string, now: string) {
  const {
    id: _id,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    createdBy: _createdBy,
    updatedBy: _updatedBy,
    publishedAt: _publishedAt,
    status: _status,
    coverImage: _coverImage,
    gallery: _gallery,
    ...content
  } = record

  return {
    ...content,
    title: String(record.title).trim(),
    slug: String(record.slug).trim(),
    description: String(record.description).trim(),
    excerpt: String(record.excerpt).trim(),
    status: 'draft',
    featured: Boolean(record.featured),
    featuredOrder:
      typeof record.featuredOrder === 'number' ? record.featuredOrder : 0,
    coverImage: {
      url: '',
      fileId: '',
      alt: `Imagem pendente para ${String(record.title).trim()}`
    },
    gallery: [],
    createdAt: now,
    updatedAt: now,
    createdBy: uid,
    updatedBy: uid
  }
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

function getImportItems(payload: ImportPayload): ImportItem[] {
  const attractions = Array.isArray(payload.attractions)
    ? payload.attractions
    : []

  const culturalGroups = Array.isArray(payload.culturalGroups)
    ? payload.culturalGroups
    : []

  return [
    ...attractions.map(record => ({
      record,
      collection: 'attractions' as const
    })),
    ...culturalGroups.map(record => ({
      record,
      collection: 'cultural-groups' as const
    }))
  ].map(({ record, collection }) => {
    const title =
      typeof record.title === 'string' ? record.title : 'Registro sem título'

    const slug = typeof record.slug === 'string' ? record.slug : ''

    if (!isValidRecord(record)) {
      return {
        collection,
        title,
        slug,
        status: 'invalid',
        reason: 'Campos obrigatórios ausentes ou inválidos.'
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

    const body = (await request.json()) as {
      action?: 'preview' | 'import'
      payload?: ImportPayload
    }

    if (!body.payload || !body.action) {
      return NextResponse.json(
        { error: 'Dados de importação inválidos.' },
        { status: 400 }
      )
    }

    if (!['preview', 'import'].includes(body.action)) {
      return NextResponse.json({ error: 'Ação inválida.' }, { status: 400 })
    }

    const payload = body.payload

    if (
      !Array.isArray(payload.attractions) ||
      !Array.isArray(payload.culturalGroups)
    ) {
      return NextResponse.json(
        {
          error: 'O JSON precisa conter os arrays attractions e culturalGroups.'
        },
        { status: 400 }
      )
    }

    const items = getImportItems(payload)

    const [existingAttractions, existingGroups] = await Promise.all([
      getExistingSlugs('attractions'),
      getExistingSlugs('cultural-groups')
    ])

    const existingByCollection = {
      attractions: existingAttractions,
      'cultural-groups': existingGroups
    }

    const seen = {
      attractions: new Set<string>(),
      'cultural-groups': new Set<string>()
    }

    const analyzedItems = items.map(item => {
      if (item.status === 'invalid') {
        return item
      }

      const existing = existingByCollection[item.collection]
      const imported = seen[item.collection]

      if (existing.has(item.slug)) {
        return {
          ...item,
          status: 'duplicate' as const,
          reason: 'Este slug já existe no Firestore.'
        }
      }

      if (imported.has(item.slug)) {
        return {
          ...item,
          status: 'duplicate' as const,
          reason: 'Este slug aparece mais de uma vez no JSON.'
        }
      }

      imported.add(item.slug)

      return item
    })

    const summary = {
      total: analyzedItems.length,
      ready: analyzedItems.filter(item => item.status === 'ready').length,
      duplicates: analyzedItems.filter(item => item.status === 'duplicate')
        .length,
      invalid: analyzedItems.filter(item => item.status === 'invalid').length,
      attractions: analyzedItems.filter(
        item => item.collection === 'attractions' && item.status === 'ready'
      ).length,
      culturalGroups: analyzedItems.filter(
        item => item.collection === 'cultural-groups' && item.status === 'ready'
      ).length
    }

    if (body.action === 'preview') {
      return NextResponse.json({
        success: true,
        summary,
        items: analyzedItems
      })
    }

    if (summary.ready === 0) {
      return NextResponse.json(
        { error: 'Não há registros válidos disponíveis para importar.' },
        { status: 400 }
      )
    }

    const now = new Date().toISOString()
    const batchLimit = 450
    let batch = adminDb.batch()
    let batchCount = 0
    let imported = 0

    const recordsToImport = [
      ...(payload.attractions ?? []).map(record => ({
        record,
        collection: 'attractions' as const
      })),
      ...(payload.culturalGroups ?? []).map(record => ({
        record,
        collection: 'cultural-groups' as const
      }))
    ]

    const readySlugs = new Set(
      analyzedItems
        .filter(item => item.status === 'ready')
        .map(item => `${item.collection}:${item.slug}`)
    )

    for (const item of recordsToImport) {
      const slug =
        typeof item.record.slug === 'string' ? item.record.slug.trim() : ''

      if (!readySlugs.has(`${item.collection}:${slug}`)) {
        continue
      }

      const ref = adminDb.collection(item.collection).doc()
      const data = normalizeRecord(item.record, auth.uid, now)

      batch.set(ref, data)
      batchCount += 1
      imported += 1

      if (batchCount >= batchLimit) {
        await batch.commit()
        batch = adminDb.batch()
        batchCount = 0
      }

      readySlugs.delete(`${item.collection}:${slug}`)
    }

    if (batchCount > 0) {
      await batch.commit()
    }

    return NextResponse.json({
      success: true,
      imported,
      skipped: summary.total - imported,
      message: `${imported} registros importados com sucesso.`
    })
  } catch (error) {
    console.error('Erro na importação do inventário:', error)

    return NextResponse.json(
      { error: 'Não foi possível processar a importação.' },
      { status: 500 }
    )
  }
}
