import { FieldValue } from 'firebase-admin/firestore'
import { NextRequest, NextResponse } from 'next/server'

import {
  buildUserAuditSnapshot,
  writeAdminAuditLog
} from '@/lib/audit/admin-audit'
import {
  getAllPermissions,
  isProfileType,
  isValidPermission,
  type AdminUser,
  type Permission
} from '@/lib/auth/permissions'
import { getAdminSession } from '@/lib/auth/session'
import { adminAuth, adminDb } from '@/lib/firebase/firebase-admin'

const COLLECTION = 'adminUsers'

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  return !origin || origin === request.nextUrl.origin
}

function normalizeEmail(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : ''
}

function serializeDate(value: unknown): string | null {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    return value.toDate().toISOString()
  }

  return null
}

function serializeUser(
  uid: string,
  data: FirebaseFirestore.DocumentData
): AdminUser {
  const permissions = Array.isArray(data.permissions)
    ? data.permissions.filter(isValidPermission)
    : []

  return {
    uid,
    name: typeof data.name === 'string' ? data.name : '',
    email: typeof data.email === 'string' ? data.email : '',
    profileType: isProfileType(data.profileType) ? data.profileType : 'custom',
    status:
      data.status === 'active' ||
      data.status === 'suspended' ||
      data.status === 'pending'
        ? data.status
        : 'pending',
    permissions,
    isOwner: data.isOwner === true,
    createdAt: serializeDate(data.createdAt),
    updatedAt: serializeDate(data.updatedAt)
  }
}

function canAssignPermissions(
  actor: Awaited<ReturnType<typeof getAdminSession>>,
  permissions: Permission[]
): boolean {
  if (!actor) return false
  if (actor.isOwner) return true

  return permissions.every(permission => actor.permissions.includes(permission))
}

export async function GET() {
  const actor = await getAdminSession()

  if (!actor) {
    return NextResponse.json({ message: 'Não autenticado.' }, { status: 401 })
  }

  if (!actor.isOwner && !actor.permissions.includes('users.view')) {
    return NextResponse.json(
      { message: 'Você não tem permissão para visualizar usuários.' },
      { status: 403 }
    )
  }

  try {
    const snapshot = await adminDb.collection(COLLECTION).get()

    const users = snapshot.docs
      .map(doc => serializeUser(doc.id, doc.data()))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

    return NextResponse.json({ users })
  } catch {
    return NextResponse.json(
      { message: 'Não foi possível carregar os usuários.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: 'Origem inválida.' }, { status: 403 })
  }

  const actor = await getAdminSession()

  if (!actor) {
    return NextResponse.json({ message: 'Não autenticado.' }, { status: 401 })
  }

  if (!actor.isOwner && !actor.permissions.includes('users.invite')) {
    return NextResponse.json(
      { message: 'Você não tem permissão para convidar usuários.' },
      { status: 403 }
    )
  }

  try {
    const body = await request.json()

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = normalizeEmail(body.email)

    const profileType = isProfileType(body.profileType)
      ? body.profileType
      : 'custom'

    const permissionsInput = Array.isArray(body.permissions)
      ? body.permissions
      : []

    if (!name || name.length < 2) {
      return NextResponse.json(
        { message: 'Informe um nome válido.' },
        { status: 400 }
      )
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: 'Informe um e-mail válido.' },
        { status: 400 }
      )
    }

    if (profileType === 'owner') {
      return NextResponse.json(
        { message: 'Não é possível criar outro proprietário por convite.' },
        { status: 403 }
      )
    }

    if (
      !Array.isArray(permissionsInput) ||
      !permissionsInput.every(isValidPermission)
    ) {
      return NextResponse.json(
        { message: 'A lista de permissões contém valores inválidos.' },
        { status: 400 }
      )
    }

    const permissions = [...new Set(permissionsInput as Permission[])]

    if (!canAssignPermissions(actor, permissions)) {
      return NextResponse.json(
        {
          message: 'Você não pode conceder permissões que não possui.'
        },
        { status: 403 }
      )
    }

    if (!actor.isOwner && profileType === 'administrator') {
      return NextResponse.json(
        {
          message:
            'Somente o proprietário pode atribuir o perfil administrador.'
        },
        { status: 403 }
      )
    }

    const ownerEmail = (process.env.SFC_OWNER_EMAIL ?? '').trim().toLowerCase()

    if (email === ownerEmail) {
      return NextResponse.json(
        { message: 'Este e-mail já está reservado ao proprietário.' },
        { status: 409 }
      )
    }

    let authUser

    try {
      authUser = await adminAuth.getUserByEmail(email)
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? error.code
          : null

      if (code !== 'auth/user-not-found') {
        throw error
      }

      authUser = await adminAuth.createUser({
        email,
        displayName: name,
        emailVerified: false,
        disabled: false
      })
    }

    const userRef = adminDb.collection(COLLECTION).doc(authUser.uid)
    const existing = await userRef.get()

    if (existing.exists) {
      return NextResponse.json(
        { message: 'Este usuário já está cadastrado no painel.' },
        { status: 409 }
      )
    }

    const userData = {
      uid: authUser.uid,
      name,
      email,
      profileType,
      status: 'pending',
      permissions,
      isOwner: false,
      invitedBy: actor.uid,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    }

    await userRef.set(userData)

    const invitationLink = await adminAuth.generatePasswordResetLink(email)

    const auditOk = await writeAdminAuditLog({
      actor,
      action: 'user.invited',
      targetType: 'user',
      targetId: authUser.uid,
      targetName: name,
      description: `Convidou ${name} (${email}) para o painel administrativo.`,
      after: buildUserAuditSnapshot({
        ...userData,
        status: 'pending'
      })
    })

    return NextResponse.json(
      {
        message: 'Convite criado.',
        user: {
          uid: authUser.uid,
          name,
          email,
          profileType,
          status: 'pending',
          permissions,
          isOwner: false
        },
        invitationLink,
        availablePermissions: getAllPermissions(),
        auditWarning: !auditOk
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Erro ao convidar usuário:', error)

    return NextResponse.json(
      { message: 'Não foi possível criar o convite.' },
      { status: 500 }
    )
  }
}
