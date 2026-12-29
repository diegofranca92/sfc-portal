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
    id: string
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

  const slug = slugifyGuide(
    String(body.slug ?? title)
  )

  if (title.length < 2 || !slug) {
    return null
  }

  const data: Record<string, unknown> = {
    title,
    slug,
    description: String(
      body.description ?? ''
    ).trim(),
    status: normalizeGuideStatus(body.status),
    featured: body.featured === true,
    order: Number.isFinite(Number(body.order))
      ? Number(body.order)
      : 0
  }

  const fields: Record<
    Exclude<GuideResource, 'categories'>,
    string[]
  > = {
    services: [
      'type',
      'institution',
      'address',
      'phone',
      'whatsapp',
      'website',
      'applicationUrl',
      'neighborhood',
      'openingHours',
      'sourceUrl',
      'checkedAt',
      'categoryId'
    ],
    transport: [
      'operator',
      'serviceType',
      'origin',
      'destination',
      'address',
      'phone',
      'website',
      'scheduleUrl',
      'information',
      'sourceUrl',
      'checkedAt',
      'categoryId'
    ],
    sources: [
      'sourceType',
      'website',
      'instagram',
      'facebook',
      'youtube',
      'whatsapp',
      'coverage',
      'sourceUrl',
      'checkedAt',
      'categoryId'
    ],
    alerts: [
      'severity',
      'startsAt',
      'endsAt'
    ]
  }

  if (resource === 'categories') {
    data.color = String(body.color ?? '').trim()
    data.icon = String(body.icon ?? '').trim()
  } else {
    for (const field of fields[resource]) {
      const value = body[field]

      data[field] =
        typeof value === 'string'
          ? value.trim()
          : value ?? ''
    }
  }

  if (resource === 'alerts') {
    data.severity =
      body.severity === 'critical' ||
      body.severity === 'warning'
        ? body.severity
        : 'info'
  }

  return data
}

export async function PATCH(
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
    const { resource, id } = await context.params

    if (!isGuideResource(resource) || !id) {
      return NextResponse.json(
        { error: 'Registro inválido.' },
        { status: 404 }
      )
    }

    const config = GUIDE_RESOURCES[resource]

    const access = await getApiAdminAccess(
      config.permission.edit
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

    const reference = adminDb
      .collection(config.collection)
      .doc(id)

    const snapshot = await reference.get()

    if (!snapshot.exists) {
      return NextResponse.json(
        { error: 'Registro não encontrado.' },
        { status: 404 }
      )
    }

    const before: Record<string, unknown> =
      snapshot.data() ?? {}

    const now = new Date().toISOString()

    const updated: Record<string, unknown> = {
      ...normalized,
      updatedAt: now,
      updatedBy: access.admin.uid
    }

    await reference.update(updated)

    const auditOk = await writeAdminAuditLog({
      actor: access.admin,
      action: 'content.updated',
      targetType: `guide-${resource}`,
      targetId: id,
      targetName: String(updated.title),
      description:
        `Atualizou ${config.label.toLowerCase()} ` +
        `"${String(updated.title)}" no Guia do Morador.`,
      before: {
        title: before.title,
        slug: before.slug,
        status: before.status
      },
      after: {
        title: updated.title,
        slug: updated.slug,
        status: updated.status
      }
    })

    return NextResponse.json({
      record: {
        id,
        ...before,
        ...updated
      },
      auditWarning: !auditOk
    })
  } catch (error) {
    console.error(
      'Erro ao atualizar registro do Guia:',
      error
    )

    return NextResponse.json(
      { error: 'Não foi possível atualizar o registro.' },
      { status: 500 }
    )
  }
}

export async function DELETE(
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
    const { resource, id } = await context.params

    if (!isGuideResource(resource) || !id) {
      return NextResponse.json(
        { error: 'Registro inválido.' },
        { status: 404 }
      )
    }

    const config = GUIDE_RESOURCES[resource]

    const access = await getApiAdminAccess(
      config.permission.delete
    )

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      )
    }

    const reference = adminDb
      .collection(config.collection)
      .doc(id)

    const snapshot = await reference.get()

    if (!snapshot.exists) {
      return NextResponse.json(
        { error: 'Registro não encontrado.' },
        { status: 404 }
      )
    }

    const before: Record<string, unknown> =
      snapshot.data() ?? {}

    await reference.delete()

    const auditOk = await writeAdminAuditLog({
      actor: access.admin,
      action: 'content.deleted',
      targetType: `guide-${resource}`,
      targetId: id,
      targetName: String(before.title ?? ''),
      description:
        `Excluiu ${config.label.toLowerCase()} ` +
        `"${String(before.title ?? '')}" do Guia do Morador.`,
      before: {
        title: before.title,
        slug: before.slug,
        status: before.status
      }
    })

    return NextResponse.json({
      success: true,
      auditWarning: !auditOk
    })
  } catch (error) {
    console.error(
      'Erro ao excluir registro do Guia:',
      error
    )

    return NextResponse.json(
      { error: 'Não foi possível excluir o registro.' },
      { status: 500 }
    )
  }
}