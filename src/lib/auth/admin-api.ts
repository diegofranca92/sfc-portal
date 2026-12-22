import 'server-only'

import {
  hasPermission,
  type AdminSession,
  type Permission
} from '@/lib/auth/permissions'
import { getAdminSession } from '@/lib/auth/session'

export async function getApiAdmin(
  permission?: Permission
): Promise<AdminSession | null> {
  const session = await getAdminSession()

  if (!session) return null

  if (permission && !hasPermission(session, permission)) {
    return null
  }

  return session
}
