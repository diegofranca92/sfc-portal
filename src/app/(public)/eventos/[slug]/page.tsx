import { ArrowLeft, CalendarDays, MapPin, Ticket, Users } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { EventGallery } from '@/components/public/events/event-gallery'
import { getEvent } from '@/lib/data/events'

export const instant = false

interface EventDetailPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params
}: EventDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const event = await getEvent(slug)

  if (!event) {
    return { title: 'Evento não encontrado' }
  }

  return {
    title: `${event.title} | Eventos`,
    description: event.excerpt
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'full',
    timeZone: 'America/Bahia'
  }).format(new Date(value))
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Bahia'
  }).format(new Date(value))
}

const occurrenceStatus = {
  scheduled: 'Programado',
  cancelled: 'Cancelado',
  postponed: 'Adiado'
}

export default async function EventDetailPage({
  params
}: EventDetailPageProps) {
  const { slug } = await params
  const event = await getEvent(slug)

  if (!event) notFound()

  const occurrences = [...event.occurrences].sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
  )

  return (
    <main className='bg-[#F9F6F0]'>
      <section className='bg-[#173F38] px-5 py-10 text-white sm:px-8'>
        <div className='mx-auto max-w-7xl'>
          <Link
            href='/eventos'
            className='mb-8 inline-flex items-center gap-2 text-sm text-white/75 transition hover:text-white'>
            <ArrowLeft size={16} />
            Voltar para eventos
          </Link>

          <span className='mb-4 block text-xs font-bold uppercase tracking-[0.2em] text-[#D7B36A]'>
            {event.category}
          </span>

          <h1 className='max-w-4xl font-display text-3xl leading-tight sm:text-5xl'>
            {event.title}
          </h1>

          <p className='mt-5 max-w-3xl leading-7 text-white/75'>
            {event.excerpt}
          </p>
        </div>
      </section>

      <section className='mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)] lg:py-16'>
        <div className='min-w-0'>
          {event.coverImage?.url && (
            <img
              src={event.coverImage.url}
              alt={event.coverImage.alt || event.title}
              className='mb-8 aspect-[16/9] w-full object-cover'
            />
          )}

          <div className='whitespace-pre-line text-base leading-8 text-[#292A26]/80'>
            {event.description}
          </div>

          {event.gallery?.length > 0 && (
            <div className='mt-10'>
              <h2 className='mb-5 font-display text-2xl text-[#173F38]'>
                Galeria
              </h2>

              <EventGallery images={event.gallery} eventTitle={event.title} />
            </div>
          )}
        </div>

        <aside className='space-y-6'>
          <div className='border border-[#173F38]/10 bg-white p-5 sm:p-6'>
            <h2 className='mb-5 font-display text-2xl text-[#173F38]'>
              Programação
            </h2>

            <div className='space-y-5'>
              {occurrences.map(occurrence => (
                <div
                  key={occurrence.id}
                  className='border-b border-[#173F38]/10 pb-5 last:border-0 last:pb-0'>
                  <span
                    className={`badge mb-3 ${
                      occurrence.status === 'scheduled'
                        ? 'badge-success badge-outline'
                        : occurrence.status === 'cancelled'
                          ? 'badge-error badge-outline'
                          : 'badge-warning badge-outline'
                    }`}>
                    {occurrenceStatus[occurrence.status]}
                  </span>

                  <p className='flex items-start gap-2 text-sm font-medium text-[#173F38]'>
                    <CalendarDays size={17} className='mt-0.5 shrink-0' />

                    <span>
                      {formatDate(occurrence.startsAt)}
                      <br />
                      {formatTime(occurrence.startsAt)}
                      {occurrence.endsAt &&
                        ` até ${formatTime(occurrence.endsAt)}`}
                    </span>
                  </p>

                  <p className='mt-3 flex items-start gap-2 text-sm text-[#292A26]/65'>
                    <MapPin
                      size={17}
                      className='mt-0.5 shrink-0 text-[#C49A50]'
                    />

                    <span>
                      {occurrence.location}
                      {occurrence.address && (
                        <>
                          <br />
                          {occurrence.address}
                        </>
                      )}
                    </span>
                  </p>

                  {occurrence.notes && (
                    <p className='mt-3 text-sm leading-6 text-[#292A26]/60'>
                      {occurrence.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {(event.organizer ||
            event.organizationContact ||
            event.ticketInformation ||
            event.registrationUrl) && (
            <div className='space-y-4 border border-[#173F38]/10 bg-white p-5 sm:p-6'>
              <h2 className='font-display text-xl text-[#173F38]'>
                Informações
              </h2>

              {event.organizer && (
                <p className='flex items-start gap-2 text-sm text-[#292A26]/70'>
                  <Users size={17} className='mt-0.5 shrink-0 text-[#C49A50]' />
                  Organização: {event.organizer}
                </p>
              )}

              {event.organizationContact && (
                <p className='text-sm text-[#292A26]/70'>
                  Contato: {event.organizationContact}
                </p>
              )}

              {event.ticketInformation && (
                <p className='flex items-start gap-2 text-sm text-[#292A26]/70'>
                  <Ticket
                    size={17}
                    className='mt-0.5 shrink-0 text-[#C49A50]'
                  />
                  {event.ticketInformation}
                </p>
              )}

              {event.registrationUrl && (
                <a
                  href={event.registrationUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='btn btn-primary btn-block'>
                  Inscreva-se
                </a>
              )}
            </div>
          )}
        </aside>
      </section>
    </main>
  )
}
