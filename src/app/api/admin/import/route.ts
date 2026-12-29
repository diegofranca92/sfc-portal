import { NextRequest, NextResponse } from 'next/server'

import { writeAdminAuditLog } from '@/lib/audit/admin-audit'
import { getApiAdmin, getApiAdminAccess } from '@/lib/auth/admin-api'
import { adminDb } from '@/lib/firebase/firebase-admin'

type ImportCollection = 'attractions' | 'cultural-groups' | 'events'
type ImportAction = 'preview' | 'import'

type GuideResource =
  | 'categories'
  | 'services'
  | 'transport'
  | 'sources'
  | 'alerts'

type ImportStatus = 'ready' | 'duplicate' | 'invalid'

interface ImportRecord {
  title?: string
  slug?: string
  description?: string
  excerpt?: string
  category?: string
  categorySlug?: string
  categoryId?: string
  coverImage?: unknown
  gallery?: unknown
  occurrences?: unknown
  [key: string]: unknown
}

interface ImportItem {
  collection?: string
  resource?: string
  title: string
  slug: string
  status: ImportStatus
  reason?: string
}

interface GuideUnifiedPayload {
  categories?: ImportRecord[]
  services?: ImportRecord[]
  transport?: ImportRecord[]
  sources?: ImportRecord[]
  alerts?: ImportRecord[]
}

interface LegacyPayload {
  collection?: ImportCollection
  records?: ImportRecord[]
  action?: ImportAction
}

interface GuidePayload {
  resource?: 'unified'
  guide?: GuideUnifiedPayload
  action?: ImportAction
}

const LEGACY_COLLECTIONS: ImportCollection[] = [
  'attractions',
  'cultural-groups',
  'events'
]

const GUIDE_RESOURCES: GuideResource[] = [
  'categories',
  'services',
  'transport',
  'sources',
  'alerts'
]

const GUIDE_COLLECTIONS: Record<GuideResource, string> = {
  categories: 'residentGuideCategories',
  services: 'residentGuideServices',
  transport: 'residentGuideTransport',
  sources: 'residentGuideSources',
  alerts: 'residentGuideAlerts'
}

const GUIDE_PERMISSIONS: Record<
  GuideResource,
  { view: string; create: string }
> = {
  categories: {
    view: 'guide.categories.view',
    create: 'guide.categories.create'
  },
  services: {
    view: 'guide.services.view',
    create: 'guide.services.create'
  },
  transport: {
    view: 'guide.transport.view',
    create: 'guide.transport.create'
  },
  sources: {
    view: 'guide.sources.view',
    create: 'guide.sources.create'
  },
  alerts: {
    view: 'guide.alerts.view',
    create: 'guide.alerts.create'
  }
}

const BATCH_LIMIT = 450

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin')
  return !origin || origin === request.nextUrl.origin
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value))
}

function isValidMediaAsset(value: unknown): value is Record<string, unknown> {
  if (!isObject(value)) return false

  return (
    typeof value.url === 'string' &&
    typeof value.fileId === 'string' &&
    typeof value.alt === 'string'
  )
}

function isValidOccurrence(value: unknown): boolean {
  if (!isObject(value)) return false

  const validStatus = ['scheduled', 'cancelled', 'postponed'].includes(
    String(value.status)
  )

  const validDate =
    isNonEmptyString(value.startsAt) &&
    !Number.isNaN(Date.parse(value.startsAt))

  return (
    isNonEmptyString(value.id) &&
    validDate &&
    isNonEmptyString(value.location) &&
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

  const invalidIndex = record.occurrences.findIndex(
    occurrence => !isValidOccurrence(occurrence)
  )

  if (invalidIndex >= 0) {
    return `A ocorrência ${invalidIndex + 1} possui dados inválidos.`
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

function validateLegacyRecord(
  record: ImportRecord,
  collection: ImportCollection
): string | null {
  if (!isObject(record)) {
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
    return value
  }

  return {
    url: '',
    fileId: '',
    alt: `Imagem pendente para ${title}`
  }
}

function normalizeLegacyRecord(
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

function validateGuideRecord(
  resource: GuideResource,
  record: ImportRecord
): string | null {
  if (!isObject(record)) {
    return 'Registro inválido.'
  }

  if (!isNonEmptyString(record.title)) {
    return 'Título obrigatório.'
  }

  if (!isNonEmptyString(record.slug)) {
    return 'Slug obrigatório.'
  }

  if (!isNonEmptyString(record.description)) {
    return 'Descrição obrigatória.'
  }

  // A categoria é opcional.
  // Quando categorySlug for informado, a API verifica se ela existe
  // no Firestore ou se está sendo criada no mesmo JSON.
  if (
    resource === 'services' &&
    record.categorySlug !== undefined &&
    !isNonEmptyString(record.categorySlug)
  ) {
    return 'O categorySlug informado é inválido.'
  }

  if (
    resource === 'services' &&
    record.categoryId !== undefined &&
    !isNonEmptyString(record.categoryId)
  ) {
    return 'O categoryId informado é inválido.'
  }

  if (resource === 'alerts') {
    if (
      record.severity !== 'info' &&
      record.severity !== 'warning' &&
      record.severity !== 'critical'
    ) {
      return 'Gravidade inválida.'
    }
  }

  if (resource === 'services' && !isNonEmptyString(record.type)) {
    return 'Informe o tipo de serviço.'
  }

  return null
}
function normalizeGuideRecord(
  record: ImportRecord,
  resource: GuideResource,
  uid: string,
  now: string,
  categoryId?: string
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

  return {
    ...content,
    title: String(record.title).trim(),
    slug: String(record.slug).trim(),
    description: String(record.description).trim(),
    categoryId:
      resource === 'categories'
        ? null
        : (categoryId ?? record.categoryId ?? null),
    status: 'draft',
    featured: Boolean(record.featured),
    order: Number.isFinite(Number(record.order)) ? Number(record.order) : 0,
    createdAt: now,
    updatedAt: now,
    createdBy: uid,
    updatedBy: uid,
    ...(resource === 'alerts'
      ? {
          severity: record.severity,
          startsAt: record.startsAt ?? '',
          endsAt: record.endsAt ?? ''
        }
      : {})
  }
}

function getSummary(items: ImportItem[]) {
  return {
    total: items.length,
    ready: items.filter(item => item.status === 'ready').length,
    duplicates: items.filter(item => item.status === 'duplicate').length,
    invalid: items.filter(item => item.status === 'invalid').length
  }
}

function isValidLegacyCollection(value: unknown): value is ImportCollection {
  return (
    typeof value === 'string' &&
    LEGACY_COLLECTIONS.includes(value as ImportCollection)
  )
}

function parseGuidePayload(value: unknown): GuideUnifiedPayload | null {
  if (!isObject(value)) return null

  const result: GuideUnifiedPayload = {}

  for (const resource of GUIDE_RESOURCES) {
    const records = value[resource]

    if (records === undefined) {
      result[resource] = []
      continue
    }

    if (!Array.isArray(records) || !records.every(item => isObject(item))) {
      return null
    }

    result[resource] = records as ImportRecord[]
  }

  const total = GUIDE_RESOURCES.reduce(
    (sum, resource) => sum + (result[resource]?.length ?? 0),
    0
  )

  return total > 0 ? result : null
}

async function getExistingSlugs(collection: string): Promise<Set<string>> {
  const snapshot = await adminDb.collection(collection).get()

  return new Set(
    snapshot.docs
      .map(doc => doc.data().slug)
      .filter((slug): slug is string => typeof slug === 'string')
  )
}

async function importLegacy(body: LegacyPayload, request: NextRequest) {
  const collection = body.collection
  const records = body.records
  const action = body.action

  if (!isValidLegacyCollection(collection)) {
    return NextResponse.json(
      { error: 'Selecione uma coleção válida para importar.' },
      { status: 400 }
    )
  }

  if (!Array.isArray(records) || records.length === 0) {
    return NextResponse.json(
      { error: 'O arquivo não contém registros para importar.' },
      { status: 400 }
    )
  }

  if (records.length > 2000) {
    return NextResponse.json(
      { error: 'O limite é de 2.000 registros por operação.' },
      { status: 400 }
    )
  }

  const auth = await getApiAdmin()

  if (!auth) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  const existingSlugs = await getExistingSlugs(collection)
  const seen = new Set<string>()

  const items: ImportItem[] = records.map(record => {
    const title = isNonEmptyString(record?.title)
      ? record.title.trim()
      : 'Registro sem título'

    const slug = isNonEmptyString(record?.slug) ? record.slug.trim() : ''

    const reason = validateLegacyRecord(record, collection)

    if (reason) {
      return {
        collection,
        title,
        slug,
        status: 'invalid',
        reason
      }
    }

    if (existingSlugs.has(slug)) {
      return {
        collection,
        title,
        slug,
        status: 'duplicate',
        reason: 'Este slug já existe no Firestore.'
      }
    }

    if (seen.has(slug)) {
      return {
        collection,
        title,
        slug,
        status: 'duplicate',
        reason: 'Este slug aparece mais de uma vez no JSON.'
      }
    }

    seen.add(slug)

    return {
      collection,
      title,
      slug,
      status: 'ready'
    }
  })

  const summary = getSummary(items)

  if (action === 'preview') {
    return NextResponse.json({
      success: true,
      collection,
      summary,
      items
    })
  }

  if (summary.ready === 0) {
    return NextResponse.json(
      {
        error: 'Não há registros válidos disponíveis para importar.',
        summary,
        items
      },
      { status: 400 }
    )
  }

  const now = new Date().toISOString()
  const readySlugs = new Set(
    items.filter(item => item.status === 'ready').map(item => item.slug)
  )

  let batch = adminDb.batch()
  let batchCount = 0
  let imported = 0

  for (const record of records) {
    const slug = isNonEmptyString(record.slug) ? record.slug.trim() : ''

    if (!readySlugs.has(slug)) continue

    const ref = adminDb.collection(collection).doc()

    batch.set(ref, normalizeLegacyRecord(record, auth.uid, now, collection))

    imported += 1
    batchCount += 1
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
    skipped: records.length - imported,
    summary,
    message: `${imported} registros importados com sucesso.`
  })
}

async function importGuide(body: GuidePayload, request: NextRequest) {
  const guide = parseGuidePayload(body.guide)

  if (!guide) {
    return NextResponse.json(
      {
        error:
          'O JSON do Guia é inválido ou não contém registros. Utilize as listas categories, services, transport, sources e alerts.'
      },
      { status: 400 }
    )
  }

  const totalRecords = GUIDE_RESOURCES.reduce(
    (sum, resource) => sum + (guide[resource]?.length ?? 0),
    0
  )

  if (totalRecords > 2000) {
    return NextResponse.json(
      { error: 'O limite é de 2.000 registros por operação.' },
      { status: 400 }
    )
  }

  const accessResults = await Promise.all(
    GUIDE_RESOURCES.filter(resource => (guide[resource]?.length ?? 0) > 0).map(
      async resource => {
        const permission =
          body.action === 'preview'
            ? GUIDE_PERMISSIONS[resource].view
            : GUIDE_PERMISSIONS[resource].create

        const access = await getApiAdminAccess(permission as never)

        return { resource, access }
      }
    )
  )

  const denied = accessResults.find(result => !result.access.authorized)

  if (denied && !denied.access.authorized) {
    return NextResponse.json(
      { error: denied.access.error },
      { status: denied.access.status }
    )
  }

  const admin = accessResults.find(result => result.access.authorized)?.access

  if (!admin || !admin.authorized) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  const categorySnapshot = await adminDb
    .collection(GUIDE_COLLECTIONS.categories)
    .get()

  const categoryIds = new Map<string, string>()

  categorySnapshot.docs.forEach(doc => {
    const slug = doc.data().slug

    if (typeof slug === 'string') {
      categoryIds.set(slug, doc.id)
    }
  })

  const incomingCategories = guide.categories ?? []

  for (const category of incomingCategories) {
    if (
      isNonEmptyString(category.slug) &&
      !categoryIds.has(category.slug.trim())
    ) {
      // A categoria ainda não tem ID. A validação dos serviços
      // considera o slug como categoria que será criada na importação.
      categoryIds.set(
        category.slug.trim(),
        `__pending__${category.slug.trim()}`
      )
    }
  }

  const analyzedByResource: Record<string, ImportItem[]> = {}
  const existingByResource: Partial<Record<GuideResource, Set<string>>> = {}
  const seenByResource: Partial<Record<GuideResource, Set<string>>> = {}

  for (const resource of GUIDE_RESOURCES) {
    const resourceRecords = guide[resource] ?? []

    if (resourceRecords.length === 0) {
      analyzedByResource[resource] = []
      continue
    }

    const existingSlugs = await getExistingSlugs(GUIDE_COLLECTIONS[resource])

    existingByResource[resource] = existingSlugs

    const seen = new Set<string>()
    seenByResource[resource] = seen

    analyzedByResource[resource] = resourceRecords.map(record => {
      const title = isNonEmptyString(record.title)
        ? record.title.trim()
        : 'Registro sem título'

      const slug = isNonEmptyString(record.slug) ? record.slug.trim() : ''

      const reason = validateGuideRecord(resource, record)

      if (reason) {
        return {
          resource,
          title,
          slug,
          status: 'invalid',
          reason
        }
      }

      if (existingSlugs.has(slug)) {
        return {
          resource,
          title,
          slug,
          status: 'duplicate',
          reason: 'Este slug já existe no Firestore.'
        }
      }

      if (seen.has(slug)) {
        return {
          resource,
          title,
          slug,
          status: 'duplicate',
          reason: 'Este slug aparece mais de uma vez no JSON.'
        }
      }

      if (resource !== 'categories' && isNonEmptyString(record.categorySlug)) {
        const categorySlug = record.categorySlug.trim()

        if (!categoryIds.has(categorySlug)) {
          return {
            resource,
            title,
            slug,
            status: 'invalid',
            reason: `Categoria "${categorySlug}" não encontrada no Firestore nem no JSON.`
          }
        }
      }

      seen.add(slug)

      return {
        resource,
        title,
        slug,
        status: 'ready'
      }
    })
  }

  const allItems = GUIDE_RESOURCES.flatMap(
    resource => analyzedByResource[resource] ?? []
  )

  const summary = getSummary(allItems)

  const resources = Object.fromEntries(
    GUIDE_RESOURCES.map(resource => [
      resource,
      getSummary(analyzedByResource[resource] ?? [])
    ])
  )

  if (body.action === 'preview') {
    return NextResponse.json({
      success: true,
      resource: 'unified',
      summary,
      resources,
      items: allItems
    })
  }

  if (summary.ready === 0) {
    return NextResponse.json(
      {
        error: 'Não há registros válidos disponíveis para importar.',
        summary,
        resources,
        items: allItems
      },
      { status: 400 }
    )
  }

  const now = new Date().toISOString()
  const imported: Array<{
    id: string
    title: string
    slug: string
    resource: GuideResource
  }> = []

  // As categorias são importadas primeiro. Os IDs reais são armazenados
  // em categoryIds para os serviços e demais registros relacionados.
  for (const resource of GUIDE_RESOURCES) {
    const resourceRecords = guide[resource] ?? []
    const resourceItems = analyzedByResource[resource] ?? []

    const readySlugs = new Set(
      resourceItems
        .filter(item => item.status === 'ready')
        .map(item => item.slug)
    )

    let batch = adminDb.batch()
    let batchCount = 0

    for (const record of resourceRecords) {
      const slug = isNonEmptyString(record.slug) ? record.slug.trim() : ''

      if (!readySlugs.has(slug)) continue

      let categoryId: string | undefined

      if (resource !== 'categories' && isNonEmptyString(record.categorySlug)) {
        const resolved = categoryIds.get(record.categorySlug.trim())

        if (!resolved || resolved.startsWith('__pending__')) {
          // Proteção adicional: nunca gravar uma referência de categoria
          // temporária ou inexistente.
          continue
        }

        categoryId = resolved
      } else if (
        resource !== 'categories' &&
        isNonEmptyString(record.categoryId)
      ) {
        categoryId = record.categoryId.trim()
      }

      const ref = adminDb.collection(GUIDE_COLLECTIONS[resource]).doc()

      batch.set(
        ref,
        normalizeGuideRecord(record, resource, admin.admin.uid, now, categoryId)
      )

      if (resource === 'categories') {
        categoryIds.set(slug, ref.id)
      }

      imported.push({
        id: ref.id,
        title: String(record.title).trim(),
        slug,
        resource
      })

      readySlugs.delete(slug)
      batchCount += 1

      if (batchCount >= BATCH_LIMIT) {
        await batch.commit()
        batch = adminDb.batch()
        batchCount = 0
      }
    }

    if (batchCount > 0) {
      await batch.commit()
    }
  }

  let auditWarning = false

  for (const item of imported) {
    try {
      const auditOk = await writeAdminAuditLog({
        actor: admin.admin,
        action: 'content.created',
        targetType: `guide-${item.resource}`,
        targetId: item.id,
        targetName: item.title,
        description: `Importou o registro "${item.title}" para o Guia do Morador.`,
        after: {
          title: item.title,
          slug: item.slug,
          status: 'draft',
          imported: true
        },
        metadata: {
          source: 'guide-import',
          resource: item.resource
        }
      })

      if (!auditOk) auditWarning = true
    } catch (auditError) {
      console.error('[GUIDE IMPORT AUDIT]', auditError)
      auditWarning = true
    }
  }

  return NextResponse.json({
    success: true,
    resource: 'unified',
    imported: imported.length,
    skipped: totalRecords - imported.length,
    summary: {
      ...summary,
      ready: imported.length,
      invalid: summary.invalid,
      duplicates: summary.duplicates
    },
    resources,
    auditWarning,
    items: allItems,
    message: `${imported.length} registros importados como rascunho.`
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

    const body = (await request.json()) as LegacyPayload & GuidePayload

    if (body.action !== 'preview' && body.action !== 'import') {
      return NextResponse.json(
        { error: 'Ação de importação inválida.' },
        { status: 400 }
      )
    }

    if (body.resource === 'unified') {
      return await importGuide(body, request)
    }

    return await importLegacy(body, request)
  } catch (error) {
    console.error('[ADMIN IMPORT]', error)

    return NextResponse.json(
      { error: 'Não foi possível processar a importação.' },
      { status: 500 }
    )
  }
}
