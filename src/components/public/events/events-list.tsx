import { CalendarDays, Clock3 } from "lucide-react";

import type { PortalEvent } from "@/lib/data/events";
import { EventCard } from "./event-card";

interface EventsListProps {
  events: PortalEvent[];
}

export function EventsList({ events }: EventsListProps) {
  const now = Date.now();

  const upcomingEvents = events
    .flatMap((event) =>
      event.occurrences
        .filter(
          (occurrence) =>
            occurrence.status === "scheduled" &&
            new Date(occurrence.startsAt).getTime() >= now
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
      <div className="flex min-h-[360px] flex-col items-center justify-center border border-dashed border-[#173F38]/20 bg-white px-6 py-12 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-[#F3EDE1] text-[#173F38]">
          <CalendarDays size={28} strokeWidth={1.4} />
        </div>

        <span className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A75A42]">
          Agenda cultural
        </span>

        <h2 className="mt-3 font-display text-3xl text-[#173F38]">
          Novas experiências em breve.
        </h2>

        <p className="mt-4 max-w-md text-sm leading-7 text-[#292A26]/60">
          Ainda não há eventos futuros publicados. Em breve,
          este espaço reunirá a programação cultural, as
          celebrações e os encontros de São Francisco do Conde.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="text-sm text-[#292A26]/60">
          <strong className="text-[#173F38]">
            {upcomingEvents.length}
          </strong>{" "}
          {upcomingEvents.length === 1
            ? "próxima ocorrência"
            : "próximas ocorrências"}
        </p>

        <span className="inline-flex items-center gap-2 text-xs text-[#292A26]/50">
          <Clock3 size={14} />
          Agenda futura
        </span>
      </div>

      <div className="flex flex-col gap-6">
        {upcomingEvents.map(({ event, occurrence }) => (
          <EventCard
            key={`${event.id}-${occurrence.id}`}
            event={event}
            occurrence={occurrence}
          />
        ))}
      </div>
    </div>
  );
}