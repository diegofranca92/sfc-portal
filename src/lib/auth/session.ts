import 'server-only'

import { FieldValue } from 'firebase-admin/firestore'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import {
  isProfileType,
  isUserStatus,
  normalizePermissions,
  type AdminSession,
  type ProfileType
} from '@/lib/auth/permissions'
import { adminAuth, adminDb } from '@/lib/firebase/firebase-admin'

export const ADMIN_SESSION_COOKIE = '__session'

const SESSION_DURATION = 5 * 24 * 60 * 60 * 1000
const ADMIN_USERS_COLLECTION = 'adminUsers'

function getOwnerEmail(): string {
  return (process.env.SFC_OWNER_EMAIL ?? '').trim().toLowerCase()
}

function normalizeEmail(email?: string | null): string {
  return (email ?? '').trim().toLowerCase()
}

async function ensureOwnerAccount(
  uid: string,
  email: string,
  name: string
): Promise<void> {
  const ownerEmail = getOwnerEmail()

  if (!ownerEmail || email !== ownerEmail) return

  const userRef = adminDb.collection(ADMIN_USERS_COLLECTION).doc(uid)
  const snapshot = await userRef.get()

  const ownerData = {
    uid,
    email,
    name: name || 'Proprietário',
    profileType: 'owner' as ProfileType,
    status: 'active',
    permissions: [],
    isOwner: true,
    updatedAt: FieldValue.serverTimestamp()
  }

  if (!snapshot.exists) {
    await userRef.set({
      ...ownerData,
      createdAt: FieldValue.serverTimestamp()
    })

    return
  }

  await userRef.set(ownerData, { merge: true })
}

async function getUserRecord(
  uid: string,
  emailFromToken: string
): Promise<AdminSession | null> {
  const snapshot = await adminDb
    .collection(ADMIN_USERS_COLLECTION)
    .doc(uid)
    .get()

  if (!snapshot.exists) return null

  const data = snapshot.data()

  if (!data) return null

  const email = normalizeEmail(data.email)

  if (!email || email !== emailFromToken) return null

  if (!isUserStatus(data.status) || data.status !== 'active') {
    return null
  }

  const profileType = isProfileType(data.profileType)
    ? data.profileType
    : 'custom'

  return {
    uid,
    email,
    name: typeof data.name === 'string' ? data.name : '',
    profileType,
    status: 'active',
    permissions: normalizePermissions(data.permissions),
    isOwner: data.isOwner === true,
    createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? null,
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? null
  }
}

export async function createAdminSession(idToken: string): Promise<string> {
  const decodedToken = await adminAuth.verifyIdToken(idToken, true)

  const email = normalizeEmail(decodedToken.email)

  if (!email) {
    throw new Error('ADMIN_EMAIL_REQUIRED')
  }

  await ensureOwnerAccount(decodedToken.uid, email, decodedToken.name ?? '')

  const user = await getUserRecord(decodedToken.uid, email)

  if (!user) {
    throw new Error('ADMIN_NOT_ALLOWED')
  }

  return adminAuth.createSessionCookie(idToken, {
    expiresIn: SESSION_DURATION
  })
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value

  if (!sessionCookie) return null

  try {
    const decodedToken = await adminAuth.verifySessionCookie(
      sessionCookie,
      true
    )

    const email = normalizeEmail(decodedToken.email)

    if (!email) return null

    await ensureOwnerAccount(decodedToken.uid, email, decodedToken.name ?? '')

    return getUserRecord(decodedToken.uid, email)
  } catch {
    return null
  }
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession()

  if (!session) {
    redirect('/admin/login')
  }

  return session
}
