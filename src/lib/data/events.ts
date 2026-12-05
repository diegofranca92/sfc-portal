export interface EventOccurrence {
  id: string;
  startsAt: string;
  endsAt?: string;
  location: string;
  address?: string;
  status: "scheduled" | "cancelled" | "postponed";
}

export interface PortalEvent {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  description: string;
  coverImage: string;
  organizer?: string;
  occurrences: EventOccurrence[];
  status: "draft" | "published" | "archived";
  featured?: boolean;
}

export const EVENTS_CONTENT: PortalEvent[] = [];

export function getEvent(slug: string) {
  return EVENTS_CONTENT.find(
    (event) =>
      event.slug === slug &&
      event.status === "published"
  );
}

export function getPublishedEvents() {
  return EVENTS_CONTENT.filter(
    (event) => event.status === "published"
  );
}

export function getUpcomingOccurrences(event: PortalEvent) {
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