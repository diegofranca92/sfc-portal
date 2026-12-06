
import {
  adaptAttraction,
  adaptCulturalGroup,
} from "@/lib/adapters/portal-content-adapter";

import { ATTRACTIONS } from "@/lib/data/attractions";
import { CULTURAL_GROUPS } from "@/lib/data/cultural-groups";

import type {
  PortalViewContent,
  PortalGalleryImage,
} from "@/types/portal-view";

/**
 * Compatibilidade com os componentes públicos existentes.
 *
 * O nome PortalContent será mantido durante a migração.
 * Novos componentes poderão utilizar PortalViewContent.
 */
export type PortalContent = PortalViewContent;

export type { PortalGalleryImage };

/**
 * Dados públicos de Turismo.
 */
export const TOURISM_CONTENT: PortalContent[] =
  ATTRACTIONS.map(adaptAttraction);

/**
 * Dados públicos de Cultura.
 */
export const CULTURE_CONTENT: PortalContent[] =
  CULTURAL_GROUPS.map(adaptCulturalGroup);

/**
 * Busca um atrativo turístico publicado pelo slug.
 */
export function getTourismContent(
  slug: string
): PortalContent | undefined {
  return TOURISM_CONTENT.find(
    (item) => item.slug === slug && item.published
  );
}

/**
 * Busca um conteúdo cultural publicado pelo slug.
 */
export function getCultureContent(
  slug: string
): PortalContent | undefined {
  return CULTURE_CONTENT.find(
    (item) => item.slug === slug && item.published
  );
}
