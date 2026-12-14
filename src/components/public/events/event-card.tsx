import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import Link from 'next/link'

import type { EventOccurrence, PortalEvent } from '@/types/event'

interface EventCardProps {
  event: PortalEvent
  occurrence: EventOccurrence
}

function formatEventDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Bahia'
  }).format(new Date(value))
}

function formatEventTime(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Bahia'
  }).format(new Date(value))
}

export function EventCard({ event, occurrence }: EventCardProps) {
  return (
    <article className='group flex min-w-0 flex-col overflow-hidden border border-[#173F38]/10 bg-white sm:flex-row'>
      <Link
        href={`/eventos/${event.slug}`}
        className='relative block aspect-[16/10] shrink-0 overflow-hidden bg-[#E5DCCB] sm:aspect-auto sm:w-[38%]'
        aria-label={`Conheça o evento ${event.title}`}>
        {event.coverImage?.url ? (
          <img
            src={event.coverImage.url}
            alt={event.coverImage.alt || event.title}
            className='absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105'
          />
        ) : (
          <div className='absolute inset-0 flex items-center justify-center text-[#173F38]/40'>
            <CalendarDays size={42} />
          </div>
        )}

        <span className='absolute left-4 top-4 rounded-full bg-[#173F38]/85 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.13em] text-white backdrop-blur-sm'>
          {event.category}
        </span>
      </Link>

      <div className='flex flex-1 flex-col justify-center p-6 sm:p-8'>
        <div className='flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-[#292A26]/55'>
          <span className='inline-flex items-center gap-2'>
            <CalendarDays size={14} className='text-[#C49A50]' />
            {formatEventDate(occurrence.startsAt)}
          </span>
          <span>{formatEventTime(occurrence.startsAt)}</span>
        </div>

        <Link href={`/eventos/${event.slug}`}>
          <h2 className='mt-4 font-display text-2xl leading-tight text-[#292A26] transition-colors group-hover:text-[#173F38] sm:text-3xl'>
            {event.title}
          </h2>
        </Link>

        <p className='mt-3 text-sm leading-7 text-[#292A26]/65'>
          {event.excerpt}
        </p>

        <div className='mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#173F38]/10 pt-5'>
          <span className='inline-flex items-center gap-2 text-xs text-[#292A26]/55'>
            <MapPin size={14} className='text-[#C49A50]' />
            {occurrence.location}
          </span>

          <Link
            href={`/eventos/${event.slug}`}
            className='inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[#173F38]'>
            Detalhes
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  )
}
