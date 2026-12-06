
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import type { PortalEvent } from "@/types/event";
import { EventCard } from "./event-card";

interface EventsListProps {
  events: PortalEvent[];
}

export function EventsList({ events }: EventsListProps) {
  const upcomingEvents = events
    .flatMap((event) =>
      event.occurrences
        .filter(
          (occurrence) => occurrence.status === "scheduled"
        )
        .map((occurrence) => ({
          event,
          occurrence,
        }))
    )
    .sort(
      (a, b) =>
        new Date(a.occurrence.startsAt).getTime() -
        new Date(b.occurrence.startsAt).getTime()
    );

  if (upcomingEvents.length === 0) {
    return (
      <section className="mx-auto flex max-w-2xl flex-col items-center px-6 py-24 text-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CalendarDays size={30} />
        </div>

        <span className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-heritage-gold">
          Agenda cultural
        </span>

        <h2 className="font-display text-3xl text-primary sm:text-4xl">
          Nenhum evento programado
        </h2>

        <p className="mt-4 leading-7 text-base-content/65">
          Estamos preparando nossa agenda. Em breve você encontrará
          aqui eventos, celebrações e manifestações culturais de
          São Francisco do Conde.
        </p>

        <Link
          href="/cultura"
          className="btn btn-primary mt-8"
        >
          Conheça nossa cultura
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-content px-6 py-16">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {upcomingEvents.map(({ event, occurrence }) => (
          <EventCard
            key={`${event.id}-${occurrence.id}`}
            event={event}
            occurrence={occurrence}
          />
        ))}
      </div>
    </section>
  );
}
