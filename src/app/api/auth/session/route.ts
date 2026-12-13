
import { NextRequest, NextResponse } from "next/server";

import {
  ADMIN_SESSION_COOKIE,
  createAdminSession,
} from "@/lib/auth/session";

const SESSION_DURATION = 5 * 24 * 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");

    if (origin && origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { error: "Origem da requisição inválida." },
        { status: 403 },
      );
    }

    const body = await request.json();
    const idToken = body?.idToken;

    if (
      typeof idToken !== "string" ||
      !idToken.trim()
    ) {
      return NextResponse.json(
        { error: "Token de autenticação não informado." },
        { status: 400 },
      );
    }

    const sessionCookie = await createAdminSession(idToken);

    const response = NextResponse.json({
      success: true,
    });

    response.cookies.set({
      name: ADMIN_SESSION_COOKIE,
      value: sessionCookie,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION / 1000,
    });

    return response;
  } catch (error) {
    console.error("Erro ao criar sessão administrativa:", error);

    const message =
      error instanceof Error &&
      error.message === "ADMIN_NOT_ALLOWED"
        ? "Este usuário não possui autorização administrativa."
        : "Não foi possível autenticar a sessão.";

    return NextResponse.json(
      { error: message },
      { status: 401 },
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({
    success: true,
  });

  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}
