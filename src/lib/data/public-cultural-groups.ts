import 'server-only'

import { connection } from 'next/server'

import { adaptCulturalGroup } from '@/lib/adapters/portal-content-adapter'
import { CULTURAL_GROUPS } from '@/lib/data/cultural-groups'
import { adminDb } from '@/lib/firebase/firebase-admin'

import type {
  CulturalGroupPortalContent,
  CulturalGroupPortalSource
} from '@/types/portal-view'

export async function getPublicCulturalGroups(): Promise<
  CulturalGroupPortalContent[]
> {
  await connection()

  const snapshot = await adminDb.collection('cultural-groups').get()

  const firestoreGroups: CulturalGroupPortalSource[] = snapshot.docs.map(
    document =>
      ({
        ...document.data(),
        id: document.id
      }) as CulturalGroupPortalSource
  )

  const groupsBySlug = new Map<string, CulturalGroupPortalSource>()

  for (const group of CULTURAL_GROUPS) {
    groupsBySlug.set(group.slug, group)
  }

  for (const group of firestoreGroups) {
    groupsBySlug.set(group.slug, group)
  }

  return Array.from(groupsBySlug.values())
    .map(adaptCulturalGroup)
    .filter(group => group.published)
    .sort((a, b) => {
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1
      }

      return a.featuredOrder - b.featuredOrder
    })
}
