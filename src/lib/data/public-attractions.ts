import 'server-only'

import { connection } from 'next/server'

import { adaptAttraction } from '@/lib/adapters/portal-content-adapter'
import { ATTRACTIONS } from '@/lib/data/attractions'
import { adminDb } from '@/lib/firebase/firebase-admin'

import type {
  AttractionPortalSource,
  PortalViewContent
} from '@/types/portal-view'

function normalizeAttraction(
  data: Partial<AttractionPortalSource>,
  id: string,
  fallback?: AttractionPortalSource
): AttractionPortalSource | null {
  const merged = {
    ...fallback,
    ...data,
    id,
    slug: data.slug || fallback?.slug,
    coverImage: data.coverImage || fallback?.coverImage,
    gallery: data.gallery ?? fallback?.gallery ?? [],
    location: data.location ?? fallback?.location ?? {},
    relatedSlugs: data.relatedSlugs ?? fallback?.relatedSlugs
  }

  if (
    !merged.slug ||
    !merged.title ||
    !merged.category ||
    !merged.coverImage?.url
  ) {
    return null
  }

  return merged as AttractionPortalSource
}

function sortAttractions(items: PortalViewContent[]) {
  return [...items].sort((a, b) => {
    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1
    }

    return a.featuredOrder - b.featuredOrder
  })
}

export async function getPublicTourismContent(): Promise<PortalViewContent[]> {
  await connection()

  const staticBySlug = new Map(ATTRACTIONS.map(item => [item.slug, item]))

  try {
    const snapshot = await adminDb.collection('attractions').get()

    const firestoreBySlug = new Map<string, AttractionPortalSource>()

    snapshot.docs.forEach(document => {
      const data = document.data() as Partial<AttractionPortalSource>

      const fallback = data.slug ? staticBySlug.get(data.slug) : undefined

      const attraction = normalizeAttraction(data, document.id, fallback)

      if (attraction) {
        firestoreBySlug.set(attraction.slug, attraction)
      }
    })

    const mergedBySlug = new Map<string, AttractionPortalSource>()

    ATTRACTIONS.forEach(item => {
      mergedBySlug.set(item.slug, item)
    })

    firestoreBySlug.forEach((item, slug) => {
      mergedBySlug.set(slug, item)
    })

    const adapted = Array.from(mergedBySlug.values())
      .map(adaptAttraction)
      .filter(item => item.published)

    return sortAttractions(adapted)
  } catch (error) {
    console.error(
      'Não foi possível consultar os atrativos no Firestore:',
      error
    )

    return sortAttractions(
      ATTRACTIONS.map(adaptAttraction).filter(item => item.published)
    )
  }
}
