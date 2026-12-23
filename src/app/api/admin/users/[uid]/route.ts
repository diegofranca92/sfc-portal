import { FieldValue } from 'firebase-admin/firestore'
import { NextRequest, NextResponse } from 'next/server'

import {
  buildUserAuditSnapshot,
  writeAdminAuditLog
} from '@/lib/audit/admin-audit'
import {
  isProfileType,
  isValidPermission,
  type Permission
} from '@/lib/auth/permissions'
import { getAdminSession } from '@/lib/auth/session'
import { adminAuth, adminDb } from '@/lib/firebase/firebase-admin'

const COLLECTION = 'adminUsers'

interface RouteContext {
  params: Promise<{ uid: string }>
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  return !origin || origin === request.nextUrl.origin
}

function canAssignPermissions(
  actor: NonNullable<Awaited<ReturnType<typeof getAdminSession>>>,
  permissions: Permission[]
): boolean {
  if (actor.isOwner) return true

  return permissions.every(permission => actor.permissions.includes(permission))
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: 'Origem inválida.' }, { status: 403 })
  }

  const actor = await getAdminSession()

  if (!actor) {
    return NextResponse.json({ message: 'Não autenticado.' }, { status: 401 })
  }

  const { uid } = await context.params

  if (!uid || uid === actor.uid) {
    return NextResponse.json(
      {
        message: 'Não é permitido alterar sua própria conta por esta rota.'
      },
      { status: 400 }
    )
  }

  const userRef = adminDb.collection(COLLECTION).doc(uid)
  const snapshot = await userRef.get()

  if (!snapshot.exists) {
    return NextResponse.json(
      { message: 'Usuário não encontrado.' },
      { status: 404 }
    )
  }

  const current = snapshot.data()

  if (!current) {
    return NextResponse.json(
      { message: 'Registro de usuário inválido.' },
      { status: 400 }
    )
  }

  if (current.isOwner === true) {
    return NextResponse.json(
      { message: 'O proprietário não pode ser alterado por esta rota.' },
      { status: 403 }
    )
  }

  try {
    const body = await request.json()
    const updates: Record<string, unknown> = {}

    if (body.name !== undefined) {
      if (!actor.isOwner && !actor.permissions.includes('users.edit')) {
        return NextResponse.json(
          { message: 'Você não pode editar usuários.' },
          { status: 403 }
        )
      }

      if (typeof body.name !== 'string' || body.name.trim().length < 2) {
        return NextResponse.json(
          { message: 'Informe um nome válido.' },
          { status: 400 }
        )
      }

      updates.name = body.name.trim()
    }

    if (body.profileType !== undefined) {
      if (
        !actor.isOwner &&
        !actor.permissions.includes('users.managePermissions')
      ) {
        return NextResponse.json(
          { message: 'Você não pode alterar perfis.' },
          { status: 403 }
        )
      }

      if (!isProfileType(body.profileType) || body.profileType === 'owner') {
        return NextResponse.json(
          { message: 'Perfil inválido.' },
          { status: 400 }
        )
      }

      if (!actor.isOwner && body.profileType === 'administrator') {
        return NextResponse.json(
          {
            message:
              'Somente o proprietário pode atribuir o perfil administrador.'
          },
          { status: 403 }
        )
      }

      updates.profileType = body.profileType
    }

    if (body.permissions !== undefined) {
      if (
        !actor.isOwner &&
        !actor.permissions.includes('users.managePermissions')
      ) {
        return NextResponse.json(
          { message: 'Você não pode gerenciar permissões.' },
          { status: 403 }
        )
      }

      if (
        !Array.isArray(body.permissions) ||
        !body.permissions.every(isValidPermission)
      ) {
        return NextResponse.json(
          { message: 'A lista de permissões contém valores inválidos.' },
          { status: 400 }
        )
      }

      const permissions = [...new Set(body.permissions as Permission[])]

      if (!canAssignPermissions(actor, permissions)) {
        return NextResponse.json(
          {
            message: 'Você não pode conceder permissões que não possui.'
          },
          { status: 403 }
        )
      }

      updates.permissions = permissions
    }

    if (body.status !== undefined) {
      if (!actor.isOwner && !actor.permissions.includes('users.suspend')) {
        return NextResponse.json(
          { message: 'Você não pode alterar a situação de usuários.' },
          { status: 403 }
        )
      }

      if (body.status !== 'active' && body.status !== 'suspended') {
        return NextResponse.json(
          { message: 'Situação inválida.' },
          { status: 400 }
        )
      }

      updates.status = body.status
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { message: 'Nenhuma alteração informada.' },
        { status: 400 }
      )
    }

    updates.updatedAt = FieldValue.serverTimestamp()

    await userRef.update(updates)

    if (updates.status === 'suspended') {
      await adminAuth.updateUser(uid, { disabled: true })
      await adminAuth.revokeRefreshTokens(uid)
    }

    if (updates.status === 'active') {
      await adminAuth.updateUser(uid, { disabled: false })
    }

    // Tipagem explícita para preservar os campos dinâmicos do Firestore.
    const updatedUser: Record<string, unknown> = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString()
    }

    const beforeSnapshot = buildUserAuditSnapshot(current)
    const afterSnapshot = buildUserAuditSnapshot(updatedUser)

    const auditResults: boolean[] = []

    const permissionsChanged =
      updates.permissions !== undefined &&
      JSON.stringify(current.permissions ?? []) !==
        JSON.stringify(updates.permissions)

    if (permissionsChanged) {
      auditResults.push(
        await writeAdminAuditLog({
          actor,
          action: 'user.permissions_changed',
          targetType: 'user',
          targetId: uid,
          targetName: String(updatedUser.name ?? ''),
          description: `Alterou as permissões de ${String(updatedUser.name ?? uid)}.`,
          before: beforeSnapshot,
          after: afterSnapshot
        })
      )
    }

    const profileChanged =
      updates.profileType !== undefined &&
      updates.profileType !== current.profileType

    const nameChanged =
      updates.name !== undefined && updates.name !== current.name

    if (profileChanged || nameChanged) {
      auditResults.push(
        await writeAdminAuditLog({
          actor,
          action: 'user.updated',
          targetType: 'user',
          targetId: uid,
          targetName: String(updatedUser.name ?? ''),
          description: `Atualizou os dados de ${String(updatedUser.name ?? uid)}.`,
          before: beforeSnapshot,
          after: afterSnapshot
        })
      )
    }

    if (updates.status === 'suspended' && current.status !== 'suspended') {
      auditResults.push(
        await writeAdminAuditLog({
          actor,
          action: 'user.suspended',
          targetType: 'user',
          targetId: uid,
          targetName: String(updatedUser.name ?? ''),
          description: `Suspendeu o acesso de ${String(updatedUser.name ?? uid)}.`,
          before: beforeSnapshot,
          after: afterSnapshot
        })
      )
    }

    if (updates.status === 'active' && current.status !== 'active') {
      auditResults.push(
        await writeAdminAuditLog({
          actor,
          action: 'user.activated',
          targetType: 'user',
          targetId: uid,
          targetName: String(updatedUser.name ?? ''),
          description: `Ativou o acesso de ${String(updatedUser.name ?? uid)}.`,
          before: beforeSnapshot,
          after: afterSnapshot
        })
      )
    }

    return NextResponse.json({
      message: 'Usuário atualizado com sucesso.',
      auditWarning: auditResults.some(result => !result)
    })
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error)

    return NextResponse.json(
      { message: 'Não foi possível atualizar o usuário.' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: 'Origem inválida.' }, { status: 403 })
  }

  const actor = await getAdminSession()

  if (!actor) {
    return NextResponse.json({ message: 'Não autenticado.' }, { status: 401 })
  }

  if (!actor.isOwner && !actor.permissions.includes('users.remove')) {
    return NextResponse.json(
      { message: 'Você não tem permissão para remover usuários.' },
      { status: 403 }
    )
  }

  const { uid } = await context.params

  if (!uid || uid === actor.uid) {
    return NextResponse.json(
      { message: 'Não é permitido remover sua própria conta.' },
      { status: 400 }
    )
  }

  const userRef = adminDb.collection(COLLECTION).doc(uid)
  const snapshot = await userRef.get()

  if (!snapshot.exists) {
    return NextResponse.json(
      { message: 'Usuário não encontrado.' },
      { status: 404 }
    )
  }

  const current = snapshot.data()

  if (current?.isOwner === true) {
    return NextResponse.json(
      { message: 'O proprietário não pode ser removido.' },
      { status: 403 }
    )
  }

  try {
    const auditSnapshot = buildUserAuditSnapshot(current)

    await adminAuth.deleteUser(uid)
    await userRef.delete()

    const auditOk = await writeAdminAuditLog({
      actor,
      action: 'user.removed',
      targetType: 'user',
      targetId: uid,
      targetName: String(current?.name ?? ''),
      description: `Removeu o usuário ${String(current?.name ?? uid)} do painel administrativo.`,
      before: auditSnapshot
    })

    return NextResponse.json({
      message: 'Usuário removido com sucesso.',
      auditWarning: !auditOk
    })
  } catch (error) {
    console.error('Erro ao remover usuário:', error)

    return NextResponse.json(
      { message: 'Não foi possível remover o usuário.' },
      { status: 500 }
    )
  }
}
