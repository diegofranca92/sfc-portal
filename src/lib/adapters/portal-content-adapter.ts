import type { AttractionCategory } from '@/types/attraction'

import type { CulturalCategory } from '@/types/cultural-group'

import type {
  AttractionPortalSource,
  CulturalGroupPortalContent,
  CulturalGroupPortalSource,
  PortalGalleryImage,
  PortalViewContent
} from '@/types/portal-view'

const ATTRACTION_CATEGORY_LABELS: Record<AttractionCategory, string> = {
  island: 'Ilhas e paisagens',
  beach: 'Praias',
  historical: 'Patrimônio histórico',
  religious: 'Patrimônio religioso',
  nature: 'Natureza',
  viewpoint: 'Paisagens e mirantes',
  experience: 'Experiências',
  other: 'Outros atrativos'
}

const CULTURAL_CATEGORY_LABELS: Record<CulturalCategory, string> = {
  capoeira: 'Capoeira',
  samba: 'Samba de roda',
  charanga: 'Charangas',
  dance: 'Dança',
  music: 'Música',
  religious: 'Religiosidade',
  craft: 'Artesanato',
  traditional: 'Tradições',
  other: 'Outras expressões'
}

function adaptGallery(
  images: {
    url: string
    alt: string
    caption?: string
    credit?: string
  }[] = []
): PortalGalleryImage[] {
  return images.map(image => ({
    src: image.url,
    alt: image.alt,
    caption: image.caption,
    credit: image.credit
  }))
}

export function adaptAttraction(
  item: AttractionPortalSource
): PortalViewContent {
  const address = item.location?.address
  const neighborhood = item.location?.neighborhood

  return {
    id: item.id,
    title: item.title,
    slug: item.slug,

    category: item.category,
    categoryLabel:
      item.categoryLabel ?? ATTRACTION_CATEGORY_LABELS[item.category],

    excerpt: item.excerpt,
    description: item.description,

    coverImage: item.coverImage.url,
    gallery: adaptGallery(item.gallery),

    location: neighborhood ?? address,
    address,

    visitingInformation: item.visitingInformation,
    howToGetThere: item.howToGetThere,

    published: item.status === 'published',

    featured: item.featured,
    featuredOrder: item.featuredOrder,

    relatedSlugs: item.relatedSlugs
  }
}

export function adaptCulturalGroup(
  item: CulturalGroupPortalSource
): CulturalGroupPortalContent {
  const presentation = item.presentation

  return {
    id: item.id,
    title: item.title,
    slug: item.slug,

    category: item.category,
    categoryLabel:
      presentation?.categoryLabel ?? CULTURAL_CATEGORY_LABELS[item.category],

    excerpt: item.excerpt,
    description: item.description,

    coverImage: item.coverImage.url,
    gallery: adaptGallery(item.gallery),

    location: presentation?.location ?? item.neighborhood,

    address: presentation?.address,

    visitingInformation: presentation?.visitingInformation,

    howToGetThere: presentation?.howToGetThere,

    // Dados específicos do grupo cultural.
    history: item.history,
    activities: item.activities ?? [],
    neighborhood: item.neighborhood,
    foundedAt: item.foundedAt,

    contact: item.contact,

    socialLinks: item.socialLinks,

    published: item.status === 'published',

    featured: item.featured,
    featuredOrder: item.featuredOrder,

    relatedSlugs: presentation?.relatedSlugs
  }
}

export function getPublishedPortalContent(
  items: PortalViewContent[]
): PortalViewContent[] {
  return items.filter(item => item.published)
}

export function findPortalContentBySlug(
  items: PortalViewContent[],
  slug: string
): PortalViewContent | undefined {
  return items.find(item => item.slug === slug && item.published)
}

export function getRelatedPortalContent(
  item: PortalViewContent,
  items: PortalViewContent[]
): PortalViewContent[] {
  if (!item.relatedSlugs?.length) {
    return []
  }

  return item.relatedSlugs
    .map(slug => findPortalContentBySlug(items, slug))
    .filter((related): related is PortalViewContent => related !== undefined)
}
