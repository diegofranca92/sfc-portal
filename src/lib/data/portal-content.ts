import {
  adaptAttraction,
  adaptCulturalGroup
} from '@/lib/adapters/portal-content-adapter'

import { ATTRACTIONS } from '@/lib/data/attractions'
import { CULTURAL_GROUPS } from '@/lib/data/cultural-groups'
import { getPublicTourismContent } from '@/lib/data/public-attractions'
import { getPublicCulturalGroups } from '@/lib/data/public-cultural-groups'

import type {
  CulturalGroupPortalContent,
  PortalGalleryImage,
  PortalViewContent
} from '@/types/portal-view'

export type PortalContent = PortalViewContent

export type { PortalGalleryImage }

export const TOURISM_CONTENT: PortalContent[] = ATTRACTIONS.map(adaptAttraction)

export const CULTURE_CONTENT: CulturalGroupPortalContent[] =
  CULTURAL_GROUPS.map(adaptCulturalGroup)

export async function getTourismContents(): Promise<PortalContent[]> {
  return getPublicTourismContent()
}

export async function getTourismContent(
  slug: string
): Promise<PortalContent | undefined> {
  const items = await getPublicTourismContent()

  return items.find(item => item.slug === slug && item.published)
}

export async function getCultureContents(): Promise<
  CulturalGroupPortalContent[]
> {
  return getPublicCulturalGroups()
}

export async function getCultureContent(
  slug: string
): Promise<CulturalGroupPortalContent | undefined> {
  const items = await getPublicCulturalGroups()

  return items.find(item => item.slug === slug && item.published)
}
