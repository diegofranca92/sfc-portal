import type { EventOccurrence, PortalEvent } from '@/types/event'

export type { EventOccurrence, PortalEvent } from '@/types/event'

export async function getEvent(slug: string): Promise<PortalEvent | undefined> {
  const events = await getPublishedEvents()
  return events.find(event => event.slug === slug)
}

export async function getPublishedEvents(): Promise<PortalEvent[]> {
  const { getPublicEvents } = await import('@/lib/data/public-events')
  return getPublicEvents()
}

export function getUpcomingOccurrences(event: PortalEvent): EventOccurrence[] {
  const now = Date.now()

  return event.occurrences
    .filter(
      occurrence =>
        occurrence.status === 'scheduled' &&
        new Date(occurrence.startsAt).getTime() >= now
    )
    .sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    )
}
