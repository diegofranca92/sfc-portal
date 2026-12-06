
import type {
  PortalEvent,
  EventOccurrence,
} from "@/types/event";

export type {
  PortalEvent,
  EventOccurrence,
} from "@/types/event";

export const EVENTS_CONTENT: PortalEvent[] = [];

export function getEvent(slug: string): PortalEvent | undefined {
  return EVENTS_CONTENT.find(
    (event) =>
      event.slug === slug &&
      event.status === "published"
  );
}

export function getPublishedEvents(): PortalEvent[] {
  return EVENTS_CONTENT.filter(
    (event) => event.status === "published"
  );
}

export function getUpcomingOccurrences(
  event: PortalEvent
): EventOccurrence[] {
  const now = Date.now();

  return event.occurrences
    .filter(
      (occurrence) =>
        occurrence.status === "scheduled" &&
        new Date(occurrence.startsAt).getTime() >= now
    )
    .sort(
      (a, b) =>
        new Date(a.startsAt).getTime() -
        new Date(b.startsAt).getTime()
    );
}
