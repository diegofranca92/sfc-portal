import 'server-only'

import { adminDb } from '@/lib/firebase/firebase-admin'
import type { PortalEvent } from '@/types/event'
import { PortalEventSource } from '@/types/event-view'
import { connection } from 'next/server'

export async function getPublicEvents(): Promise<PortalEvent[]> {
  await connection()

  const snapshot = await adminDb
    .collection('events')
    .where('status', '==', 'published')
    .get()

  return snapshot.docs
    .map(
      document =>
        ({
          ...document.data(),
          id: document.id
        }) as PortalEventSource as PortalEvent
    )
    .filter(event => Array.isArray(event.occurrences))
    .sort((a, b) => {
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1
      }

      return a.featuredOrder - b.featuredOrder
    })
}
