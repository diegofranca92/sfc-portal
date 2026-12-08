import { NextRequest, NextResponse } from "next/server";

import { adminDb } from "@/lib//firebase/firebase-admin";
import { getApiAdmin } from "@/lib/auth/admin-api";
import type { Banner } from "@/types/banner";

export const runtime = "nodejs";

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");

  return !origin || origin === request.nextUrl.origin;
}

export async function GET() {
  const admin = await getApiAdmin();

  if (!admin) {
    return NextResponse.json(
      { error: "Não autorizado." },
      { status: 401 },
    );
  }

  try {
    const snapshot = await adminDb.collection("banners").get();

    const banners = snapshot.docs
      .map((document) => ({
        ...document.data(),
        id: document.id,
      }) as Banner)
      .sort((a, b) => a.order - b.order);

    return NextResponse.json({ banners });
  } catch (error) {
    console.error("Erro ao consultar banners:", error);

    return NextResponse.json(
      { error: "Não foi possível consultar os banners." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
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

    const now = new Date().toISOString();

    const bannerData = {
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
      createdAt: now,
      updatedAt: now,
      createdBy: admin.email,
      updatedBy: admin.email,
    };

    const document = await adminDb
      .collection("banners")
      .add(bannerData);

    return NextResponse.json(
      {
        banner: {
          id: document.id,
          ...bannerData,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Erro ao cadastrar banner:", error);

    return NextResponse.json(
      { error: "Não foi possível cadastrar o banner." },
      { status: 500 },
    );
  }
}