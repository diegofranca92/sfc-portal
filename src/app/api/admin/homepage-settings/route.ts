import { NextRequest, NextResponse } from "next/server";

import { adminDb } from "@/lib/firebase/firebase-admin";
import { getApiAdmin } from "@/lib/auth/admin-api";

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

export async function GET(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: "Origem inválida." },
      { status: 403 },
    );
  }

  const admin = await getApiAdmin();

  if (!admin) {
    return NextResponse.json(
      { error: "Não autorizado." },
      { status: 401 },
    );
  }

  try {
    const snapshot = await adminDb
      .collection("settings")
      .doc("homepage")
      .get();

    const data = snapshot.data();

    return NextResponse.json({
      autoplay:
        typeof data?.autoplay === "boolean"
          ? data.autoplay
          : true,
    });
  } catch (error) {
    console.error("Erro ao buscar configurações da página inicial:", error);

    return NextResponse.json(
      { error: "Não foi possível carregar as configurações." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: "Origem inválida." },
      { status: 403 },
    );
  }

  const admin = await getApiAdmin();

  if (!admin) {
    return NextResponse.json(
      { error: "Não autorizado." },
      { status: 401 },
    );
  }

  try {
    const body = await request.json();

    if (typeof body.autoplay !== "boolean") {
      return NextResponse.json(
        { error: "O valor do autoplay deve ser verdadeiro ou falso." },
        { status: 400 },
      );
    }

    const settings = {
      autoplay: body.autoplay,
      updatedAt: new Date().toISOString(),
      updatedBy: admin.email,
    };

    await adminDb
      .collection("settings")
      .doc("homepage")
      .set(settings, { merge: true });

    return NextResponse.json({
      success: true,
      ...settings,
    });
  } catch (error) {
    console.error("Erro ao salvar configurações da página inicial:", error);

    return NextResponse.json(
      { error: "Não foi possível salvar as configurações." },
      { status: 500 },
    );
  }
}