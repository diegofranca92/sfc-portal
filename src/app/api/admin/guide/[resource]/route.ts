import { NextRequest, NextResponse } from 'next/server'

import { getApiAdminAccess } from '@/lib/auth/admin-api'
import { adminDb } from '@/lib/firebase/firebase-admin'
import { writeAdminAuditLog } from '@/lib/audit/admin-audit'
import {
  GUIDE_RESOURCES,
  isGuideResource,
  normalizeGuideStatus,
  slugifyGuide
} from '@/lib/guide/guide-config'

import type { GuideResource } from '@/types/resident-guide'

interface RouteContext {
  params: Promise<{
    resource: string
  }>
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')

  return !origin || origin === request.nextUrl.origin
}

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    !Array.isArray(value)
  )
}

function normalizePayload(
  body: Record<string, unknown>,
  resource: GuideResource
): Record<string, unknown> | null {
  const title = String(body.title ?? '').trim()
  const description = String(
    body.description ?? ''
  ).trim()

  const slug = slugifyGuide(
    String(body.slug ?? title)
  )

  if (title.length < 2 || !slug) {
    return null
  }

  if (description.length > 5000) {
    return null
  }

  const data: Record<string, unknown> = {
    title,
    slug,
    description,
    status: normalizeGuideStatus(body.status),
    featured: body.featured === true,
    order: Number.isFinite(Number(body.order))
      ? Number(body.order)
      : 0
  }

  if (resource === 'categories') {
    data.color = String(body.color ?? '').trim()
    data.icon = String(body.icon ?? '').trim()
  }

  if (resource === 'services') {
    data.type = String(body.type ?? '').trim()
    data.institution = String(
      body.institution ?? ''
    ).trim()
    data.address = String(body.address ?? '').trim()
    data.phone = String(body.phone ?? '').trim()
    data.whatsapp = String(body.whatsapp ?? '').trim()
    data.website = String(body.website ?? '').trim()
    data.applicationUrl = String(
      body.applicationUrl ?? ''
    ).trim()
    data.neighborhood = String(
      body.neighborhood ?? ''
    ).trim()
    data.openingHours = String(
      body.openingHours ?? ''
    ).trim()
    data.sourceUrl = String(
      body.sourceUrl ?? ''
    ).trim()
    data.checkedAt = String(
      body.checkedAt ?? ''
    ).trim()
    data.categoryId = String(
      body.categoryId ?? ''
    ).trim()
  }

  if (resource === 'transport') {
    data.operator = String(body.operator ?? '').trim()
    data.serviceType = String(
      body.serviceType ?? ''
    ).trim()
    data.origin = String(body.origin ?? '').trim()
    data.destination = String(
      body.destination ?? ''
    ).trim()
    data.address = String(body.address ?? '').trim()
    data.phone = String(body.phone ?? '').trim()
    data.website = String(body.website ?? '').trim()
    data.scheduleUrl = String(
      body.scheduleUrl ?? ''
    ).trim()
    data.information = String(
      body.information ?? ''
    ).trim()
    data.sourceUrl = String(
      body.sourceUrl ?? ''
    ).trim()
    data.checkedAt = String(
      body.checkedAt ?? ''
    ).trim()
    data.categoryId = String(
      body.categoryId ?? ''
    ).trim()
  }

  if (resource === 'sources') {
    data.sourceType = String(
      body.sourceType ?? ''
    ).trim()
    data.website = String(body.website ?? '').trim()
    data.instagram = String(
      body.instagram ?? ''
    ).trim()
    data.facebook = String(
      body.facebook ?? ''
    ).trim()
    data.youtube = String(
      body.youtube ?? ''
    ).trim()
    data.whatsapp = String(
      body.whatsapp ?? ''
    ).trim()
    data.coverage = String(
      body.coverage ?? ''
    ).trim()
    data.sourceUrl = String(
      body.sourceUrl ?? ''
    ).trim()
    data.checkedAt = String(
      body.checkedAt ?? ''
    ).trim()
    data.categoryId = String(
      body.categoryId ?? ''
    ).trim()
  }

  if (resource === 'alerts') {
    data.severity =
      body.severity === 'critical' ||
      body.severity === 'warning'
        ? body.severity
        : 'info'

    data.startsAt = String(
      body.startsAt ?? ''
    ).trim()

    data.endsAt = String(
      body.endsAt ?? ''
    ).trim()
  }

  return data
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { resource } = await context.params

    if (!isGuideResource(resource)) {
      return NextResponse.json(
        { error: 'Área do Guia inválida.' },
        { status: 404 }
      )
    }

    const config = GUIDE_RESOURCES[resource]

    const access = await getApiAdminAccess(
      config.permission.view
    )

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      )
    }

    const snapshot = await adminDb
      .collection(config.collection)
      .get()

    const records: Record<string, unknown>[] =
      snapshot.docs.map(document => ({
        id: document.id,
        ...document.data()
      }))

    records.sort(
      (a, b) =>
        Number(a.order ?? 0) -
        Number(b.order ?? 0)
    )

    return NextResponse.json({ records })
  } catch (error) {
    console.error(
      'Erro ao listar conteúdo do Guia:',
      error
    )

    return NextResponse.json(
      { error: 'Não foi possível carregar os registros.' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Origem da requisição inválida.' },
      { status: 403 }
    )
  }

  try {
    const { resource } = await context.params

    if (!isGuideResource(resource)) {
      return NextResponse.json(
        { error: 'Área do Guia inválida.' },
        { status: 404 }
      )
    }

    const config = GUIDE_RESOURCES[resource]

    const access = await getApiAdminAccess(
      config.permission.create
    )

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      )
    }

    const body: unknown = await request.json()

    if (!isRecord(body)) {
      return NextResponse.json(
        { error: 'Dados inválidos.' },
        { status: 400 }
      )
    }

    const normalized = normalizePayload(
      body,
      resource
    )

    if (!normalized) {
      return NextResponse.json(
        { error: 'Informe um título válido.' },
        { status: 400 }
      )
    }

    const now = new Date().toISOString()

    const data: Record<string, unknown> = {
      ...normalized,
      createdAt: now,
      updatedAt: now,
      createdBy: access.admin.uid,
      updatedBy: access.admin.uid
    }

    const document = await adminDb
      .collection(config.collection)
      .add(data)

    const auditOk = await writeAdminAuditLog({
      actor: access.admin,
      action: 'content.created',
      targetType: `guide-${resource}`,
      targetId: document.id,
      targetName: String(data.title),
      description:
        `Criou ${config.label.toLowerCase()} ` +
        `"${String(data.title)}" no Guia do Morador.`,
      after: {
        title: data.title,
        slug: data.slug,
        status: data.status,
        resource
      }
    })

    return NextResponse.json(
      {
        record: {
          id: document.id,
          ...data
        },
        auditWarning: !auditOk
      },
      { status: 201 }
    )
  } catch (error) {
    console.error(
      'Erro ao criar registro do Guia:',
      error
    )

    return NextResponse.json(
      { error: 'Não foi possível criar o registro.' },
      { status: 500 }
    )
  }
}