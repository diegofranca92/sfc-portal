
import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { adminAuth } from "@/lib/firebase/firebase-admin";

export const ADMIN_SESSION_COOKIE = "__session";

const SESSION_DURATION = 5 * 24 * 60 * 60 * 1000;

export interface AdminSession {
  uid: string;
  email: string;
  name?: string;
}

function getAllowedAdminEmails(): string[] {
  return (process.env.SFC_ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmailAllowed(
  email?: string | null,
): boolean {
  if (!email) return false;

  const allowedEmails = getAllowedAdminEmails();

  return allowedEmails.includes(email.toLowerCase());
}

export async function createAdminSession(
  idToken: string,
): Promise<string> {
  const decodedToken = await adminAuth.verifyIdToken(
    idToken,
    true,
  );

  if (!isAdminEmailAllowed(decodedToken.email)) {
    throw new Error("ADMIN_NOT_ALLOWED");
  }

  return adminAuth.createSessionCookie(idToken, {
    expiresIn: SESSION_DURATION,
  });
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(
    ADMIN_SESSION_COOKIE,
  )?.value;

  if (!sessionCookie) return null;

  try {
    const decodedToken = await adminAuth.verifySessionCookie(
      sessionCookie,
      true,
    );

    if (!isAdminEmailAllowed(decodedToken.email)) {
      return null;
    }

    return {
      uid: decodedToken.uid,
      email: decodedToken.email ?? "",
      name: decodedToken.name,
    };
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  return session;
}
