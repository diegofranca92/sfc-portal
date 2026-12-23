import 'server-only'

import { FieldValue } from 'firebase-admin/firestore'

import type { AdminSession, Permission } from '@/lib/auth/permissions'
import { adminDb } from '@/lib/firebase/firebase-admin'

export type AdminAuditAction =
  | 'user.invited'
  | 'user.updated'
  | 'user.permissions_changed'
  | 'user.activated'
  | 'user.suspended'
  | 'user.removed'
  | 'article.created'
  | 'article.updated'
  | 'article.deleted'
  | 'article.submitted'
  | 'article.approved'
  | 'article.rejected'
  | 'article.published'
  | 'article.unpublished'
  | 'content.created'
  | 'content.updated'
  | 'content.deleted'
  | 'content.submitted'
  | 'content.approved'
  | 'content.rejected'
  | 'content.published'
  | 'content.unpublished'

export interface AdminAuditInput {
  actor: AdminSession
  action: AdminAuditAction
  targetType: string
  targetId: string
  targetName?: string
  description: string
  before?: Record<string, unknown> | null
  after?: Record<string, unknown> | null
  metadata?: Record<string, unknown>
}

type AuditContentType =
  | 'attraction'
  | 'event'
  | 'cultural-group'
  | 'banner'
  | 'article'

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function textValue(value: unknown): string | null {
  return typeof value === 'string' && value.trim()
    ? value.trim().slice(0, 300)
    : null
}

function numberValue(value: unknown): number | null {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function booleanValue(value: unknown): boolean | null {
  return typeof value === 'boolean' ? value : null
}

/**
 * Gera um resumo administrativo pequeno para o histórico.
 * Não armazena descrição, texto completo, contatos, URLs de imagens
 * ou galerias inteiras.
 */
export function buildContentAuditSnapshot(
  type: AuditContentType,
  value: unknown
): Record<string, unknown> {
  const data = asRecord(value)

  const snapshot: Record<string, unknown> = {
    title: textValue(data.title),
    slug: textValue(data.slug),
    status: textValue(data.status),
    category: textValue(data.category),
    featured: booleanValue(data.featured),
    featuredOrder: numberValue(data.featuredOrder)
  }

  if (type === 'banner') {
    snapshot.placement = textValue(data.placement)
    snapshot.enabled = booleanValue(data.enabled)
    snapshot.alignment = textValue(data.alignment)
    snapshot.order = numberValue(data.order)
  }

  if (type === 'attraction') {
    snapshot.visitingStatus = textValue(data.visitingStatus)

    const location = asRecord(data.location)
    snapshot.neighborhood = textValue(location.neighborhood)
  }

  if (type === 'event') {
    snapshot.occurrencesCount = Array.isArray(data.occurrences)
      ? data.occurrences.length
      : 0
  }

  if (type === 'cultural-group') {
    snapshot.neighborhood = textValue(data.neighborhood)
    snapshot.activitiesCount = Array.isArray(data.activities)
      ? data.activities.length
      : 0
  }

  if (type === 'article') {
    snapshot.excerpt = textValue(data.excerpt)
    snapshot.authorId = textValue(data.authorId)
    snapshot.reviewStatus = textValue(data.reviewStatus)
  }

  return snapshot
}

/**
 * Snapshot de usuário sem armazenar dados de autenticação,
 * tokens, links de convite ou informações privadas.
 */
export function buildUserAuditSnapshot(
  value: unknown
): Record<string, unknown> {
  const data = asRecord(value)

  const permissions = Array.isArray(data.permissions)
    ? data.permissions.filter(
        (permission): permission is string => typeof permission === 'string'
      )
    : []

  return {
    uid: textValue(data.uid),
    name: textValue(data.name),
    email: textValue(data.email),
    profileType: textValue(data.profileType),
    status: textValue(data.status),
    isOwner: booleanValue(data.isOwner),
    permissions
  }
}

/**
 * Identifica qual permissão é necessária para uma transição de status.
 * Retorna null quando não há mudança de status.
 */
export function getContentStatusTransitionPermission(
  module: 'attractions' | 'events' | 'culturalGroups' | 'articles',
  previousStatus: unknown,
  nextStatus: unknown
): Permission | null {
  if (previousStatus === nextStatus) return null

  const permissionPrefix = {
    attractions: 'site.attractions',
    events: 'site.events',
    culturalGroups: 'site.culturalGroups',
    articles: 'blog.articles'
  }[module]

  if (nextStatus === 'published') {
    return `${permissionPrefix}.publish` as Permission
  }

  if (previousStatus === 'published') {
    return `${permissionPrefix}.unpublish` as Permission
  }

  return null
}

/**
 * Registra a ação administrativa.
 *
 * Retorna false quando o registro de auditoria falha.
 * A falha é registrada no servidor e não altera o resultado
 * da operação principal que já foi persistida.
 */
export async function writeAdminAuditLog(
  input: AdminAuditInput
): Promise<boolean> {
  try {
    await adminDb.collection('adminAuditLogs').add({
      actor: {
        uid: input.actor.uid,
        name: input.actor.name,
        email: input.actor.email
      },
      action: input.action,
      target: {
        type: input.targetType,
        id: input.targetId,
        name: input.targetName ?? null
      },
      description: input.description,
      before: input.before ?? null,
      after: input.after ?? null,
      metadata: input.metadata ?? {},
      createdAt: FieldValue.serverTimestamp()
    })

    return true
  } catch (error) {
    console.error('[ADMIN AUDIT] Não foi possível registrar a ação:', {
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      actorUid: input.actor.uid,
      error
    })

    return false
  }
}
