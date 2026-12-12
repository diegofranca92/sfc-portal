
import {
  adaptAttraction,
  adaptCulturalGroup,
} from "@/lib/adapters/portal-content-adapter";

import { ATTRACTIONS } from "@/lib/data/attractions";
import { CULTURAL_GROUPS } from "@/lib/data/cultural-groups";
import { getPublicTourismContent } from "@/lib/data/public-attractions";

import type {
  PortalViewContent,
  PortalGalleryImage,
} from "@/types/portal-view";

/**
 * Compatibilidade com os componentes públicos existentes.
 */
export type PortalContent = PortalViewContent;

export type { PortalGalleryImage };

/**
 * Dados estáticos de Turismo.
 *
 * Mantidos para compatibilidade com componentes antigos.
 * Novas páginas públicas devem usar getPublicTourismContent().
 */
export const TOURISM_CONTENT: PortalContent[] =
  ATTRACTIONS.map(adaptAttraction);

/**
 * Dados públicos estáticos de Cultura.
 */
export const CULTURE_CONTENT: PortalContent[] =
  CULTURAL_GROUPS.map(adaptCulturalGroup);

/**
 * Retorna todos os atrativos públicos atualizados.
 */
export async function getTourismContents(): Promise<
  PortalContent[]
> {
  return getPublicTourismContent();
}

/**
 * Busca um atrativo publicado pelo slug.
 */
export async function getTourismContent(
  slug: string,
): Promise<PortalContent | undefined> {
  const items = await getPublicTourismContent();

  return items.find(
    (item) => item.slug === slug && item.published,
  );
}

/**
 * Busca um conteúdo cultural publicado pelo slug.
 */
export function getCultureContent(
  slug: string,
): PortalContent | undefined {
  return CULTURE_CONTENT.find(
    (item) => item.slug === slug && item.published,
  );
}
