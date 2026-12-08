import { NextRequest, NextResponse } from "next/server";

import { getApiAdmin } from "@/lib/auth/admin-api";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const admin = await getApiAdmin();

  if (!admin) {
    return NextResponse.json(
      { error: "Não autorizado." },
      { status: 401 },
    );
  }

  const origin = request.headers.get("origin");

  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json(
      { error: "Origem inválida." },
      { status: 403 },
    );
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;

  if (!privateKey || !publicKey) {
    return NextResponse.json(
      { error: "Configuração do ImageKit incompleta." },
      { status: 500 },
    );
  }

  try {
    const incomingData = await request.formData();
    const file = incomingData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Nenhum arquivo foi enviado." },
        { status: 400 },
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Envie um arquivo de imagem válido." },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "A imagem deve ter no máximo 10 MB." },
        { status: 400 },
      );
    }

    const uploadData = new FormData();

    uploadData.append("file", file, file.name);
    uploadData.append("fileName", file.name);
    uploadData.append("folder", "/sfc/banners");
    uploadData.append("useUniqueFileName", "true");

    const credentials = Buffer
      .from(`${privateKey}:`)
      .toString("base64");

    const response = await fetch(
      "https://upload.imagekit.io/api/v1/files/upload",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${credentials}`,
        },
        body: uploadData,
      },
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Erro retornado pelo ImageKit:", result);

      return NextResponse.json(
        { error: "O ImageKit não conseguiu processar a imagem." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      image: {
        url: result.url,
        fileId: result.fileId,
        alt: file.name,
        width: result.width,
        height: result.height,
      },
    });
  } catch (error) {
    console.error("Erro no upload do ImageKit:", error);

    return NextResponse.json(
      { error: "Não foi possível enviar a imagem." },
      { status: 500 },
    );
  }
}