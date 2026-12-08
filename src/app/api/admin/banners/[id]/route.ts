import { NextRequest, NextResponse } from "next/server";

import { adminDb } from "@/lib/firebase/firebase-admin";
import { getApiAdmin } from "@/lib/auth/admin-api";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");

  return !origin || origin === request.nextUrl.origin;
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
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
    const { id } = await context.params;
    const body = await request.json();

    const document = adminDb.collection("banners").doc(id);
    const existing = await document.get();

    if (!existing.exists) {
      return NextResponse.json(
        { error: "Banner não encontrado." },
        { status: 404 },
      );
    }

    if (
      typeof body.title !== "string" ||
      !body.title.trim() ||
      !body.image?.url ||
      !body.image?.fileId
    ) {
      return NextResponse.json(
        { error: "Título e imagem são obrigatórios." },
        { status: 400 },
      );
    }

    const updatedData = {
      title: body.title.trim(),
      subtitle: body.subtitle?.trim() || "",
      description: body.description?.trim() || "",
      image: {
        url: body.image.url,
        fileId: body.image.fileId,
        alt: body.image.alt || body.title.trim(),
        caption: body.image.caption || "",
        credit: body.image.credit || "",
        width: Number(body.image.width) || undefined,
        height: Number(body.image.height) || undefined,
      },
      mobileImage: body.mobileImage || undefined,
      cta: body.cta?.label && body.cta?.href
        ? {
            label: body.cta.label.trim(),
            href: body.cta.href.trim(),
            external: Boolean(body.cta.external),
          }
        : undefined,
      enabled: Boolean(body.enabled),
      order: Math.max(0, Number(body.order) || 0),
      startsAt: body.startsAt || undefined,
      endsAt: body.endsAt || undefined,
      updatedAt: new Date().toISOString(),
      updatedBy: admin.email,
    };

    await document.update(updatedData);

    return NextResponse.json({
      success: true,
      banner: {
        id,
        ...existing.data(),
        ...updatedData,
      },
    });
  } catch (error) {
    console.error("Erro ao atualizar banner:", error);

    return NextResponse.json(
      { error: "Não foi possível atualizar o banner." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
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
    const { id } = await context.params;

    const document = adminDb.collection("banners").doc(id);
    const existing = await document.get();

    if (!existing.exists) {
      return NextResponse.json(
        { error: "Banner não encontrado." },
        { status: 404 },
      );
    }

    await document.delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro ao excluir banner:", error);

    return NextResponse.json(
      { error: "Não foi possível excluir o banner." },
      { status: 500 },
    );
  }
}