
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  RotateCcw,
} from "lucide-react";

import type { PortalEvent, EventOccurrence } from "@/types/event";

interface EventsAgendaProps {
  events: PortalEvent[];
  autoplayInterval?: number;
}

interface AgendaItem {
  event: PortalEvent;
  occurrence: EventOccurrence;
}

function getLocalDate(value: string) {
  const date = new Date(value);

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bahia",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Bahia",
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Bahia",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function EventsAgenda({
  events,
  autoplayInterval = 6000,
}: EventsAgendaProps) {
  const [selectedDate, setSelectedDate] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const allItems = useMemo<AgendaItem[]>(() => {
    return events
      .flatMap((event) =>
        event.occurrences
          .filter((occurrence) => occurrence.status === "scheduled")
          .map((occurrence) => ({ event, occurrence })),
      )
      .sort(
        (a, b) =>
          new Date(a.occurrence.startsAt).getTime() -
          new Date(b.occurrence.startsAt).getTime(),
      );
  }, [events]);

  const visibleItems = useMemo(() => {
    if (!selectedDate) return allItems;

    return allItems.filter(
      ({ occurrence }) =>
        getLocalDate(occurrence.startsAt) === selectedDate,
    );
  }, [allItems, selectedDate]);

  const activeItem = visibleItems[activeIndex];

  useEffect(() => {
    setActiveIndex(0);
  }, [selectedDate]);

  useEffect(() => {
    if (selectedDate || visibleItems.length <= 1) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % visibleItems.length);
    }, autoplayInterval);

    return () => window.clearInterval(interval);
  }, [selectedDate, visibleItems.length, autoplayInterval]);

  function showPrevious() {
    setActiveIndex((current) =>
      current <= 0 ? visibleItems.length - 1 : current - 1,
    );
  }

  function showNext() {
    setActiveIndex((current) =>
      current >= visibleItems.length - 1 ? 0 : current + 1,
    );
  }

  function clearDateFilter() {
    setSelectedDate("");
    setActiveIndex(0);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="form-control w-full sm:max-w-xs">
          <label
            htmlFor="agenda-date"
            className="label"
          >
            <span className="label-text font-medium">
              Consultar eventos por data
            </span>
          </label>

          <input
            id="agenda-date"
            type="date"
            className="input input-bordered w-full"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
        </div>

        {selectedDate && (
          <button
            type="button"
            className="btn btn-ghost btn-sm self-start sm:self-end"
            onClick={clearDateFilter}
          >
            <RotateCcw size={16} />
            Ver agenda geral
          </button>
        )}
      </div>

      {selectedDate && (
        <div className="flex items-center gap-2 text-sm text-base-content/60">
          <CalendarDays size={16} />
          <span>
            Eventos em{" "}
            {new Intl.DateTimeFormat("pt-BR", {
              timeZone: "UTC",
              dateStyle: "long",
            }).format(new Date(`${selectedDate}T12:00:00Z`))}
          </span>
        </div>
      )}

      {visibleItems.length === 0 ? (
        <div className="card border border-base-300 bg-base-100">
          <div className="card-body items-center py-12 text-center">
            <CalendarDays
              size={36}
              className="text-base-content/40"
            />

            <h3 className="card-title text-lg">
              Nenhum evento nesta data
            </h3>

            <p className="max-w-md text-sm text-base-content/60">
              Não encontramos eventos programados para o dia selecionado.
              Consulte outra data ou volte para a agenda geral.
            </p>

            <button
              type="button"
              className="btn btn-outline btn-primary btn-sm mt-2"
              onClick={clearDateFilter}
            >
              Ver agenda geral
            </button>
          </div>
        </div>
      ) : (
        <>
          <article className="card overflow-hidden border border-base-300 bg-base-100 shadow-sm">
            <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <figure className="min-h-64 bg-base-200 md:min-h-full">
                {activeItem.event.coverImage?.url ? (
                  <img
                    src={activeItem.event.coverImage.url}
                    alt={
                      activeItem.event.coverImage.alt ||
                      activeItem.event.title
                    }
                    className="h-full min-h-64 w-full object-cover md:min-h-[390px]"
                  />
                ) : (
                  <div className="flex min-h-64 w-full items-center justify-center text-base-content/30 md:min-h-[390px]">
                    <CalendarDays size={56} />
                  </div>
                )}
              </figure>

              <div className="card-body justify-center gap-4 p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge badge-primary badge-outline">
                    {activeItem.event.category}
                  </span>

                  {selectedDate && (
                    <span className="badge badge-ghost">
                      Data selecionada
                    </span>
                  )}
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-2 text-sm font-medium capitalize text-primary">
                    <CalendarDays size={16} />
                    {formatDate(activeItem.occurrence.startsAt)}
                  </p>

                  <h3 className="text-2xl font-bold leading-tight sm:text-3xl">
                    {activeItem.event.title}
                  </h3>
                </div>

                {activeItem.event.excerpt && (
                  <p className="leading-relaxed text-base-content/70">
                    {activeItem.event.excerpt}
                  </p>
                )}

                {activeItem.event.description &&
                  !activeItem.event.excerpt && (
                    <p className="leading-relaxed text-base-content/70">
                      {activeItem.event.description}
                    </p>
                  )}

                <div className="space-y-2 border-t border-base-300 pt-4">
                  <p className="flex items-start gap-2 text-sm text-base-content/70">
                    <MapPin
                      size={17}
                      className="mt-0.5 shrink-0 text-primary"
                    />
                    <span>{activeItem.occurrence.location}</span>
                  </p>

                  <p className="flex items-center gap-2 text-sm text-base-content/70">
                    <CalendarDays
                      size={17}
                      className="shrink-0 text-primary"
                    />
                    <span>
                      Às {formatTime(activeItem.occurrence.startsAt)}
                      {activeItem.occurrence.endsAt &&
                        ` até ${formatTime(activeItem.occurrence.endsAt)}`}
                    </span>
                  </p>

                  {activeItem.event.organizer && (
                    <p className="text-sm text-base-content/60">
                      Organização: {activeItem.event.organizer}
                    </p>
                  )}

                  {activeItem.occurrence.notes && (
                    <p className="text-sm text-base-content/60">
                      {activeItem.occurrence.notes}
                    </p>
                  )}
                </div>

                <div className="card-actions mt-2">
                  <Link
                    href={`/eventos/${activeItem.event.slug}`}
                    className="btn btn-primary"
                  >
                    Conhecer evento
                    <ChevronRight size={17} />
                  </Link>
                </div>
              </div>
            </div>
          </article>

          <div className="flex flex-wrap items-center gap-3">
            <span className="mr-auto text-sm text-base-content/60">
              {selectedDate
                ? `${visibleItems.length} ${
                    visibleItems.length === 1
                      ? "evento nesta data"
                      : "eventos nesta data"
                  }`
                : `${visibleItems.length} ${
                    visibleItems.length === 1
                      ? "ocorrência na agenda"
                      : "ocorrências na agenda"
                  }`}
            </span>

            <div className="join">
              <button
                type="button"
                className="btn btn-outline btn-sm join-item"
                onClick={showPrevious}
                disabled={visibleItems.length <= 1}
                aria-label="Evento anterior"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                type="button"
                className="btn btn-outline btn-sm join-item"
                onClick={showNext}
                disabled={visibleItems.length <= 1}
                aria-label="Próximo evento"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <span className="badge badge-ghost badge-lg tabular-nums">
              {activeIndex + 1} / {visibleItems.length}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
