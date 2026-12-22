import { FieldValue } from 'firebase-admin/firestore'
import { NextRequest, NextResponse } from 'next/server'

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

function canAssignPermissions(
  actor: NonNullable<Awaited<ReturnType<typeof getAdminSession>>>,
  permissions: Permission[]
): boolean {
  if (actor.isOwner) return true

  return permissions.every(permission => actor.permissions.includes(permission))
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const actor = await getAdminSession()

  if (!actor) {
    return NextResponse.json({ message: 'Não autenticado.' }, { status: 401 })
  }

  const { uid } = await context.params

  if (!uid || uid === actor.uid) {
    return NextResponse.json(
      { message: 'Não é permitido alterar sua própria conta por esta rota.' },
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

    return NextResponse.json({
      message: 'Usuário atualizado com sucesso.'
    })
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error)

    return NextResponse.json(
      { message: 'Não foi possível atualizar o usuário.' },
      { status: 500 }
    )
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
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

  if (snapshot.data()?.isOwner === true) {
    return NextResponse.json(
      { message: 'O proprietário não pode ser removido.' },
      { status: 403 }
    )
  }

  try {
    await adminAuth.deleteUser(uid)
    await userRef.delete()

    return NextResponse.json({
      message: 'Usuário removido com sucesso.'
    })
  } catch (error) {
    console.error('Erro ao remover usuário:', error)

    return NextResponse.json(
      { message: 'Não foi possível remover o usuário.' },
      { status: 500 }
    )
  }
}
