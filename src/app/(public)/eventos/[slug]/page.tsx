
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
} from "lucide-react";

import { PageIntro } from "@/components/public/sections";
import {
  EVENTS_CONTENT,
  getEvent,
  getUpcomingOccurrences,
} from "@/lib/data/events";

interface EventDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  const publishedEvents = EVENTS_CONTENT.filter(
    (event) => event.status === "published"
  );

  if (publishedEvents.length === 0) {
    return [{ slug: "__no-published-events__" }];
  }

  return publishedEvents.map((event) => ({
    slug: event.slug,
  }));
}

export async function generateMetadata({
  params,
}: EventDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = getEvent(slug);

  if (!event) {
    return {
      title: "Evento não encontrado",
    };
  }

  return {
    title: event.title,
    description: event.excerpt,
  };
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "America/Bahia",
  }).format(new Date(date));
}

export default async function EventDetailPage({
  params,
}: EventDetailPageProps) {
  const { slug } = await params;
  const event = getEvent(slug);

  if (!event) {
    notFound();
  }

  const occurrences = getUpcomingOccurrences(event);

  return (
    <>
      <PageIntro
        eyebrow={event.category}
        title={event.title}
        description={event.excerpt}
        image={event.coverImage.url}
        breadcrumb={[
          {
            label: "Eventos",
            href: "/eventos",
          },
          {
            label: event.title,
            href: `/eventos/${event.slug}`,
          },
        ]}
      />

      <section className="bg-[#F9F6F0] py-16 sm:py-20">
        <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
          <Link
            href="/eventos"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#173F38] hover:text-[#A75A42]"
          >
            <ArrowLeft size={15} />
            Voltar para a agenda
          </Link>

          <div className="mt-10 flex flex-col gap-12 lg:flex-row">
            <article className="min-w-0 flex-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#173F38]">
                Sobre o evento
              </span>

              <h2 className="mt-4 font-display text-3xl text-[#292A26] sm:text-4xl">
                Conheça esta experiência
              </h2>

              <p className="mt-7 whitespace-pre-line text-sm leading-8 text-[#292A26]/70 sm:text-base">
                {event.description}
              </p>

              {event.organizer && (
                <div className="mt-10 border-t border-[#173F38]/15 pt-6">
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#173F38]">
                    Organização
                  </span>

                  <p className="mt-2 text-sm text-[#292A26]/70">
                    {event.organizer}
                  </p>
                </div>
              )}
            </article>

            <aside className="h-fit w-full border border-[#173F38]/15 bg-white p-6 sm:p-8 lg:sticky lg:top-28 lg:w-[360px]">
              <h2 className="font-display text-2xl text-[#173F38]">
                Programação
              </h2>

              {occurrences.length > 0 ? (
                <div className="mt-6 space-y-6">
                  {occurrences.map((occurrence) => (
                    <div
                      key={occurrence.id}
                      className="border-b border-[#173F38]/10 pb-6 last:border-0 last:pb-0"
                    >
                      <div className="flex items-start gap-3">
                        <CalendarDays
                          size={19}
                          className="mt-0.5 shrink-0 text-[#C49A50]"
                        />

                        <div>
                          <p className="text-sm font-semibold text-[#292A26]">
                            {formatDate(occurrence.startsAt)}
                          </p>

                          {occurrence.endsAt && (
                            <p className="mt-1 text-xs text-[#292A26]/55">
                              Até {formatDate(occurrence.endsAt)}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex items-start gap-3">
                        <MapPin
                          size={19}
                          className="mt-0.5 shrink-0 text-[#C49A50]"
                        />

                        <div>
                          <p className="text-sm font-semibold text-[#292A26]">
                            {occurrence.location}
                          </p>

                          {occurrence.address && (
                            <p className="mt-1 text-xs leading-5 text-[#292A26]/55">
                              {occurrence.address}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm leading-7 text-[#292A26]/60">
                  Não há próximas ocorrências programadas para
                  este evento no momento.
                </p>
              )}

              <div className="mt-8 border-t border-[#173F38]/10 pt-6">
                <div className="flex items-center gap-2 text-xs text-[#292A26]/55">
                  <Users size={15} />
                  Consulte a organização para informações adicionais.
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
