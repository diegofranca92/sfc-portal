import { NextRequest, NextResponse } from "next/server";

import { adminDb } from "@/lib/firebase/firebase-admin";
import { getApiAdmin } from "@/lib/auth/admin-api";
import type { BannerAlignment, BannerPlacement } from "@/types/banner";

interface BannerDocument {
  title: string;
  subtitle?: string;
  description?: string;
  image: {
    url: string;
    fileId: string;
    alt?: string;
    caption?: string;
    credit?: string;
    width?: number | null;
    height?: number | null;
  };
  mobileImage?: unknown;
  cta?: {
    label: string;
    href: string;
    external?: boolean;
  } | null;
  placement?: BannerPlacement;
  alignment?: BannerAlignment;
  enabled: boolean;
  order: number;
  startsAt?: string | null;
  endsAt?: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

const VALID_PLACEMENTS: BannerPlacement[] = [
  "home",
  "tourism",
  "culture",
  "events",
];

const VALID_ALIGNMENTS: BannerAlignment[] = [
  "left",
  "center",
  "right",
];

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

function isBannerPlacement(value: unknown): value is BannerPlacement {
  return (
    typeof value === "string" &&
    VALID_PLACEMENTS.includes(value as BannerPlacement)
  );
}

function isBannerAlignment(value: unknown): value is BannerAlignment {
  return (
    typeof value === "string" &&
    VALID_ALIGNMENTS.includes(value as BannerAlignment)
  );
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
    const snapshot = await adminDb.collection("banners").get();

    const banners = snapshot.docs
      .map((document) => {
        const data = document.data() as BannerDocument;

        return {
          id: document.id,
          ...data,
          placement: data.placement ?? "home",
          alignment: data.alignment ?? "left",
        };
      })
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    return NextResponse.json({ banners });
  } catch (error) {
    console.error("Erro ao buscar banners:", error);

    return NextResponse.json(
      { error: "Não foi possível carregar os banners." },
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

    const placement = body.placement ?? "home";
    const alignment = body.alignment ?? "left";

    if (!isBannerPlacement(placement)) {
      return NextResponse.json(
        { error: "Destino do banner inválido." },
        { status: 400 },
      );
    }

    if (!isBannerAlignment(alignment)) {
      return NextResponse.json(
        { error: "Posição do conteúdo inválida." },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();
    const title = body.title.trim();

    const bannerData: BannerDocument = {
      title,
      subtitle: body.subtitle?.trim() || "",
      description: body.description?.trim() || "",
      image: {
        url: body.image.url,
        fileId: body.image.fileId,
        alt: body.image.alt || title,
        caption: body.image.caption || "",
        credit: body.image.credit || "",
        width: body.image.width ?? null,
        height: body.image.height ?? null,
      },
      mobileImage: body.mobileImage ?? null,
      cta:
        body.cta?.label && body.cta?.href
          ? {
              label: body.cta.label.trim(),
              href: body.cta.href.trim(),
              external: Boolean(body.cta.external),
            }
          : null,
      placement,
      alignment,
      enabled: Boolean(body.enabled),
      order: Math.max(0, Number(body.order) || 0),
      startsAt: body.startsAt || null,
      endsAt: body.endsAt || null,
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
        success: true,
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