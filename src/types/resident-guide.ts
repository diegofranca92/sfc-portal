export type GuideResource =
  | 'categories'
  | 'services'
  | 'transport'
  | 'sources'
  | 'alerts'

export type GuideStatus = 'draft' | 'published' | 'archived'

export interface GuideRecord {
  id: string
  title: string
  slug: string
  description: string

  categoryId?: string
  categorySlug?: string
  categoryName?: string

  status: GuideStatus
  featured: boolean
  order: number

  createdAt?: string | null
  updatedAt?: string | null
  createdBy?: string
  updatedBy?: string

  [key: string]: unknown
}

export interface GuideCategory extends GuideRecord {
  color?: string
  icon?: string
}

export interface GuideService extends GuideRecord {
  type: string
  institution?: string
  address?: string
  phone?: string
  whatsapp?: string
  website?: string
  applicationUrl?: string
  neighborhood?: string
  openingHours?: string
  sourceUrl?: string
  checkedAt?: string
}

export interface GuideTransport extends GuideRecord {
  operator?: string
  serviceType?: string
  origin?: string
  destination?: string
  address?: string
  phone?: string
  website?: string
  scheduleUrl?: string
  information?: string
  sourceUrl?: string
  checkedAt?: string
}

export interface GuideSource extends GuideRecord {
  sourceType?: string
  website?: string
  instagram?: string
  facebook?: string
  youtube?: string
  whatsapp?: string
  coverage?: string
  sourceUrl?: string
  checkedAt?: string
}

export interface GuideAlert extends GuideRecord {
  severity: 'info' | 'warning' | 'critical'
  startsAt?: string
  endsAt?: string
}
