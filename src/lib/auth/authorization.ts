import 'server-only'

import { redirect } from 'next/navigation'

import type { Permission } from '@/lib/auth/permissions'
import { hasPermission } from '@/lib/auth/permissions'
import { requireAdminSession } from '@/lib/auth/session'

export async function requireAdminPermission(permission: Permission) {
  const admin = await requireAdminSession()

  if (!hasPermission(admin, permission)) {
    redirect('/admin/sem-permissao')
  }

  return admin
}
