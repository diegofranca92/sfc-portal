import 'server-only'

import {
  hasPermission,
  type AdminSession,
  type Permission
} from '@/lib/auth/permissions'

import { getAdminSession } from '@/lib/auth/session'

export type ApiAdminAccess =
  | {
      authorized: true
      admin: AdminSession
    }
  | {
      authorized: false
      status: 401 | 403
      error: string
    }

export async function getApiAdminAccess(
  permission?: Permission
): Promise<ApiAdminAccess> {
  const session = await getAdminSession()

  if (!session) {
    return {
      authorized: false,
      status: 401,
      error: 'Sessão administrativa não encontrada.'
    }
  }

  if (permission && !hasPermission(session, permission)) {
    return {
      authorized: false,
      status: 403,
      error: 'Você não possui permissão para realizar esta operação.'
    }
  }

  return {
    authorized: true,
    admin: session
  }
}

/**
 * Compatibilidade com os endpoints existentes.
 * Retorna null tanto para sessão inválida quanto para falta de permissão.
 *
 * Para novos endpoints, prefira getApiAdminAccess().
 */
export async function getApiAdmin(
  permission?: Permission
): Promise<AdminSession | null> {
  const access = await getApiAdminAccess(permission)

  return access.authorized ? access.admin : null
}
