import { NextRequest, NextResponse } from 'next/server'

import {
  buildContentAuditSnapshot,
  writeAdminAuditLog
} from '@/lib/audit/admin-audit'
import { getApiAdminAccess } from '@/lib/auth/admin-api'
import { hasPermission } from '@/lib/auth/permissions'
import { adminDb } from '@/lib/firebase/firebase-admin'
import {
  deleteImageKitFileIfUnused,
  getMediaFileIds
} from '@/lib/media/imagekit'
import type { BannerAlignment, BannerPlacement } from '@/types/banner'

interface RouteContext {
  params: Promise<{ id: string }>
}

const VALID_PLACEMENTS: BannerPlacement[] = [
  'home',
  'tourism',
  'culture',
  'events'
]

const VALID_ALIGNMENTS: BannerAlignment[] = ['left', 'center', 'right']

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  return !origin || origin === request.nextUrl.origin
}

function isBannerPlacement(value: unknown): value is BannerPlacement {
  return (
    typeof value === 'string' &&
    VALID_PLACEMENTS.includes(value as BannerPlacement)
  )
}

function isBannerAlignment(value: unknown): value is BannerAlignment {
  return (
    typeof value === 'string' &&
    VALID_ALIGNMENTS.includes(value as BannerAlignment)
  )
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Origem inválida.' }, { status: 403 })
  }

  const access = await getApiAdminAccess('site.banners.edit')

  if (!access.authorized) {
    return NextResponse.json({ error: access.error }, { status: access.status })
  }

  const admin = access.admin

  try {
    const { id } = await context.params
    const body = await request.json()

    const document = adminDb.collection('banners').doc(id)
    const existing = await document.get()

    if (!existing.exists) {
      return NextResponse.json(
        { error: 'Banner não encontrado.' },
        { status: 404 }
      )
    }

    if (
      typeof body.title !== 'string' ||
      !body.title.trim() ||
      !body.image?.url ||
      !body.image?.fileId
    ) {
      return NextResponse.json(
        { error: 'Título e imagem são obrigatórios.' },
        { status: 400 }
      )
    }

    const previousData = existing.data()!
    const placement = body.placement ?? previousData.placement ?? 'home'
    const alignment = body.alignment ?? previousData.alignment ?? 'left'

    if (!isBannerPlacement(placement)) {
      return NextResponse.json(
        { error: 'Destino do banner inválido.' },
        { status: 400 }
      )
    }

    if (!isBannerAlignment(alignment)) {
      return NextResponse.json(
        { error: 'Posição do conteúdo inválida.' },
        { status: 400 }
      )
    }

    if (
      Boolean(body.enabled) !== Boolean(previousData.enabled) &&
      !hasPermission(admin, 'site.banners.toggle')
    ) {
      return NextResponse.json(
        {
          error: 'Você não possui permissão para ativar ou desativar banners.'
        },
        { status: 403 }
      )
    }

    const previousFileIds = getMediaFileIds({
      image: previousData.image,
      mobileImage: previousData.mobileImage
    })

    const newFileIds = getMediaFileIds({
      image: body.image,
      mobileImage: body.mobileImage
    })

    const updatedData = {
      title: body.title.trim(),
      subtitle: body.subtitle?.trim() || '',
      description: body.description?.trim() || '',
      image: {
        url: body.image.url,
        fileId: body.image.fileId,
        alt: body.image.alt || body.title.trim(),
        caption: body.image.caption || '',
        credit: body.image.credit || '',
        width: body.image.width ?? null,
        height: body.image.height ?? null
      },
      mobileImage: body.mobileImage ?? null,
      cta:
        body.cta?.label && body.cta?.href
          ? {
              label: body.cta.label.trim(),
              href: body.cta.href.trim(),
              external: Boolean(body.cta.external)
            }
          : null,
      placement,
      alignment,
      enabled: Boolean(body.enabled),
      order: Math.max(0, Number(body.order) || 0),
      startsAt: body.startsAt || null,
      endsAt: body.endsAt || null,
      updatedAt: new Date().toISOString(),
      updatedBy: admin.email
    }

    await document.update(updatedData)

    const beforeSnapshot = buildContentAuditSnapshot('banner', previousData)
    const afterSnapshot = buildContentAuditSnapshot('banner', updatedData)

    const auditOk = await writeAdminAuditLog({
      actor: admin,
      action: 'content.updated',
      targetType: 'banner',
      targetId: id,
      targetName: updatedData.title,
      description: `Atualizou o banner "${updatedData.title}".`,
      before: beforeSnapshot,
      after: afterSnapshot,
      metadata: {
        enabledChanged: Boolean(previousData.enabled) !== updatedData.enabled
      }
    })

    const cleanupResults = []

    for (const fileId of previousFileIds) {
      if (newFileIds.includes(fileId)) {
        continue
      }

      try {
        const result = await deleteImageKitFileIfUnused(fileId)
        cleanupResults.push({
          fileId,
          ...result
        })
      } catch (error) {
        console.error(
          `Não foi possível limpar a imagem antiga ${fileId}:`,
          error
        )

        cleanupResults.push({
          fileId,
          deleted: false,
          inUse: false
        })
      }
    }

    return NextResponse.json({
      success: true,
      banner: {
        id,
        ...previousData,
        ...updatedData
      },
      cleanup: cleanupResults,
      auditWarning: !auditOk
    })
  } catch (error) {
    console.error('Erro ao atualizar banner:', error)

    return NextResponse.json(
      { error: 'Não foi possível atualizar o banner.' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Origem inválida.' }, { status: 403 })
  }

  const access = await getApiAdminAccess('site.banners.delete')

  if (!access.authorized) {
    return NextResponse.json({ error: access.error }, { status: access.status })
  }

  try {
    const admin = access.admin
    const { id } = await context.params

    const document = adminDb.collection('banners').doc(id)
    const existing = await document.get()

    if (!existing.exists) {
      return NextResponse.json(
        { error: 'Banner não encontrado.' },
        { status: 404 }
      )
    }

    const bannerData = existing.data()!
    const auditSnapshot = buildContentAuditSnapshot('banner', bannerData)

    const fileIds = getMediaFileIds({
      image: bannerData.image,
      mobileImage: bannerData.mobileImage
    })

    await document.delete()

    const auditOk = await writeAdminAuditLog({
      actor: admin,
      action: 'content.deleted',
      targetType: 'banner',
      targetId: id,
      targetName: String(bannerData.title ?? ''),
      description: `Excluiu o banner "${String(bannerData.title ?? id)}".`,
      before: auditSnapshot
    })

    const cleanupResults = []

    for (const fileId of fileIds) {
      try {
        const result = await deleteImageKitFileIfUnused(fileId)
        cleanupResults.push({
          fileId,
          ...result
        })
      } catch (error) {
        console.error(`Não foi possível remover a imagem ${fileId}:`, error)

        cleanupResults.push({
          fileId,
          deleted: false,
          inUse: false
        })
      }
    }

    return NextResponse.json({
      success: true,
      cleanup: cleanupResults,
      auditWarning: !auditOk
    })
  } catch (error) {
    console.error('Erro ao excluir banner:', error)

    return NextResponse.json(
      { error: 'Não foi possível excluir o banner.' },
      { status: 500 }
    )
  }
}
