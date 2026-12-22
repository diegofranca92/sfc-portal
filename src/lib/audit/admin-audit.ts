import 'server-only'

import { FieldValue } from 'firebase-admin/firestore'

import type { AdminSession } from '@/lib/auth/permissions'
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
  | 'content.approved'
  | 'content.published'

interface AdminAuditInput {
  actor: AdminSession
  action: AdminAuditAction
  targetType: string
  targetId: string
  targetName?: string
  description: string
  before?: Record<string, unknown>
  after?: Record<string, unknown>
  metadata?: Record<string, unknown>
}

export async function writeAdminAuditLog(
  input: AdminAuditInput
): Promise<void> {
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
}
