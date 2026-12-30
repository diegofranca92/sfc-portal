import type { AuditFields, MediaAsset } from './content'

import type { Attraction } from './attraction'
import type { CulturalContact, CulturalGroup } from './cultural-group'

export type PortalMediaSource = Omit<MediaAsset, 'fileId'> & {
  fileId?: string
}

export interface PortalGalleryImage {
  src: string
  alt: string
  caption?: string
  credit?: string
}

export interface PortalViewContent {
  id: string
  title: string
  slug: string

  category: string
  categoryLabel: string

  excerpt: string
  description: string

  coverImage: string
  gallery: PortalGalleryImage[]

  location?: string
  address?: string

  visitingInformation?: string
  howToGetThere?: string

  published: boolean

  featured: boolean
  featuredOrder: number

  relatedSlugs?: string[]
}

export interface CulturalGroupPresentation {
  categoryLabel?: string
  location?: string
  address?: string
  visitingInformation?: string
  howToGetThere?: string
  relatedSlugs?: string[]
}

export interface CulturalGroupPortalContent extends PortalViewContent {
  history?: string
  activities?: string[]
  neighborhood?: string
  foundedAt?: string

  contact?: CulturalContact

  socialLinks?: {
    instagram?: string
    facebook?: string
    youtube?: string
    website?: string
  }
}

export type AttractionPortalSource = Omit<
  Attraction,
  keyof AuditFields | 'coverImage' | 'gallery'
> &
  Partial<AuditFields> & {
    coverImage: PortalMediaSource
    gallery: PortalMediaSource[]

    categoryLabel?: string
    relatedSlugs?: string[]
  }

export type CulturalGroupPortalSource = Omit<
  CulturalGroup,
  keyof AuditFields | 'coverImage' | 'gallery'
> &
  Partial<AuditFields> & {
    coverImage: PortalMediaSource
    gallery: PortalMediaSource[]

    presentation?: CulturalGroupPresentation
  }
