
import "server-only";

import { adminDb } from "@/lib/firebase/firebase-admin";

const IMAGEKIT_API_URL = "https://api.imagekit.io/v1/files";

const CONTENT_COLLECTIONS = [
  "banners",
  "attractions",
  "culturalGroups",
  "events",
  "history",
  "historicalPages",
];

function getPrivateKey() {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

  if (!privateKey) {
    throw new Error("IMAGEKIT_PRIVATE_KEY não configurada.");
  }

  return privateKey;
}

function extractFileIds(value: unknown): Set<string> {
  const fileIds = new Set<string>();

  function visit(current: unknown) {
    if (!current || typeof current !== "object") {
      return;
    }

    if (Array.isArray(current)) {
      current.forEach(visit);
      return;
    }

    const record = current as Record<string, unknown>;

    if (
      typeof record.fileId === "string" &&
      record.fileId.trim()
    ) {
      fileIds.add(record.fileId);
    }

    Object.values(record).forEach(visit);
  }

  visit(value);

  return fileIds;
}

/**
 * Procura o fileId em todos os documentos que podem
 * utilizar imagens do ImageKit.
 */
export async function isImageKitFileInUse(
  fileId: string,
): Promise<boolean> {
  const snapshots = await Promise.all(
    CONTENT_COLLECTIONS.map((collection) =>
      adminDb.collection(collection).get(),
    ),
  );

  for (const snapshot of snapshots) {
    for (const document of snapshot.docs) {
      const fileIds = extractFileIds(document.data());

      if (fileIds.has(fileId)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Só remove o arquivo do ImageKit se nenhuma coleção
 * ainda fizer referência ao seu fileId.
 */
export async function deleteImageKitFileIfUnused(
  fileId: string,
): Promise<{
  deleted: boolean;
  inUse: boolean;
}> {
  if (!fileId || typeof fileId !== "string") {
    throw new Error("fileId inválido.");
  }

  const inUse = await isImageKitFileInUse(fileId);

  if (inUse) {
    return {
      deleted: false,
      inUse: true,
    };
  }

  const credentials = Buffer
    .from(`${getPrivateKey()}:`)
    .toString("base64");

  const response = await fetch(
    `${IMAGEKIT_API_URL}/${encodeURIComponent(fileId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Basic ${credentials}`,
      },
      cache: "no-store",
    },
  );

  // O arquivo já não existir também é considerado limpo.
  if (response.status === 404) {
    return {
      deleted: true,
      inUse: false,
    };
  }

  if (!response.ok) {
    const details = await response.text();

    throw new Error(
      `ImageKit não conseguiu excluir o arquivo: ${details}`,
    );
  }

  return {
    deleted: true,
    inUse: false,
  };
}

/**
 * Extrai os fileIds de qualquer estrutura de mídia.
 * Útil para comparar imagens antigas e novas.
 */
export function getMediaFileIds(value: unknown): string[] {
  return [...extractFileIds(value)];
}
