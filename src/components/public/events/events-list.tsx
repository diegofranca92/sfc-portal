'use client'

import {
  CalendarDays,
  CalendarSearch,
  MapPin,
  Search,
  SlidersHorizontal,
  X
} from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'

import type { EventOccurrence, PortalEvent } from '@/types/event'

interface EventsListProps {
  events: PortalEvent[]
}

type PeriodFilter = 'all' | 'upcoming' | 'past'

const MONTH_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Bahia'
})

const DATE_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Bahia'
})

const DATETIME_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Bahia'
})

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function getValidOccurrences(event: PortalEvent[]) {
  return event
}

function getScheduledOccurrences(event: PortalEvent) {
  return (event.occurrences ?? [])
    .filter(
      occurrence =>
        occurrence.status === 'scheduled' &&
        Boolean(occurrence.startsAt) &&
        !Number.isNaN(new Date(occurrence.startsAt).getTime())
    )
    .sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    )
}

function getNextOccurrence(event: PortalEvent) {
  const now = Date.now()

  return getScheduledOccurrences(event).find(
    occurrence => new Date(occurrence.startsAt).getTime() >= now
  )
}

function getLastOccurrence(event: PortalEvent) {
  const occurrences = getScheduledOccurrences(event)

  return occurrences[occurrences.length - 1]
}

function getEventDate(event: PortalEvent) {
  const next = getNextOccurrence(event)

  if (next) return next

  return getLastOccurrence(event)
}

function formatOccurrenceDate(occurrence: EventOccurrence) {
  const startsAt = new Date(occurrence.startsAt)

  if (Number.isNaN(startsAt.getTime())) {
    return 'Data a confirmar'
  }

  if (occurrence.endsAt) {
    const endsAt = new Date(occurrence.endsAt)

    if (
      !Number.isNaN(endsAt.getTime()) &&
      startsAt.toDateString() !== endsAt.toDateString()
    ) {
      return `${DATE_FORMATTER.format(startsAt)} até ${DATE_FORMATTER.format(endsAt)}`
    }
  }

  return DATETIME_FORMATTER.format(startsAt)
}

function formatMonth(value: string) {
  const date = new Date(`${value}-01T12:00:00-03:00`)

  if (Number.isNaN(date.getTime())) return value

  const formatted = MONTH_FORMATTER.format(date)

  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

function getOccurrenceMonth(occurrence: EventOccurrence) {
  const date = new Date(occurrence.startsAt)

  if (Number.isNaN(date.getTime())) return ''

  const year = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    timeZone: 'America/Bahia'
  }).format(date)

  const month = new Intl.DateTimeFormat('en-CA', {
    month: '2-digit',
    timeZone: 'America/Bahia'
  }).format(date)

  return `${year}-${month}`
}

function isUpcoming(occurrence: EventOccurrence) {
  return new Date(occurrence.startsAt).getTime() >= Date.now()
}

function getEventSearchText(event: PortalEvent) {
  const locations = (event.occurrences ?? [])
    .map(occurrence => occurrence.location)
    .join(' ')

  return normalizeText(
    [
      event.title,
      event.excerpt,
      event.description,
      event.category,
      event.organizer,
      locations
    ]
      .filter(Boolean)
      .join(' ')
  )
}

function getEventLocations(event: PortalEvent) {
  return Array.from(
    new Set(
      (event.occurrences ?? [])
        .map(occurrence => occurrence.location?.trim())
        .filter((location): location is string => Boolean(location))
    )
  )
}

function getDisplayOccurrence(event: PortalEvent) {
  return getNextOccurrence(event) ?? getLastOccurrence(event)
}

export function EventsAgenda({ events }: EventsListProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [month, setMonth] = useState('')
  const [period, setPeriod] = useState<PeriodFilter>('all')

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          events
            .map(event => event.category?.trim())
            .filter((value): value is string => Boolean(value))
        )
      ).sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [events]
  )

  const locations = useMemo(
    () =>
      Array.from(new Set(events.flatMap(getEventLocations))).sort((a, b) =>
        a.localeCompare(b, 'pt-BR')
      ),
    [events]
  )

  const months = useMemo(() => {
    const values = events.flatMap(event =>
      getScheduledOccurrences(event).map(getOccurrenceMonth)
    )

    return Array.from(new Set(values)).filter(Boolean).sort()
  }, [events])

  const filteredEvents = useMemo(() => {
    const normalizedSearch = normalizeText(search)

    return events
      .filter(event => {
        if (normalizedSearch) {
          const searchable = getEventSearchText(event)

          if (!searchable.includes(normalizedSearch)) {
            return false
          }
        }

        if (category && event.category !== category) {
          return false
        }

        const occurrences = getScheduledOccurrences(event)

        if (location) {
          const hasLocation = occurrences.some(
            occurrence => occurrence.location === location
          )

          if (!hasLocation) return false
        }

        if (month) {
          const hasMonth = occurrences.some(
            occurrence => getOccurrenceMonth(occurrence) === month
          )

          if (!hasMonth) return false
        }

        if (period === 'upcoming') {
          const hasUpcoming = occurrences.some(isUpcoming)

          if (!hasUpcoming) return false
        }

        if (period === 'past') {
          const hasPast = occurrences.some(
            occurrence => !isUpcoming(occurrence)
          )

          if (!hasPast) return false
        }

        return true
      })
      .sort((a, b) => {
        const dateA = getEventDate(a)
        const dateB = getEventDate(b)

        const timestampA = dateA
          ? new Date(dateA.startsAt).getTime()
          : Number.MAX_SAFE_INTEGER

        const timestampB = dateB
          ? new Date(dateB.startsAt).getTime()
          : Number.MAX_SAFE_INTEGER

        if (period === 'past') {
          return timestampB - timestampA
        }

        return timestampA - timestampB
      })
  }, [events, search, category, location, month, period])

  const hasFilters = Boolean(
    search || category || location || month || period !== 'all'
  )

  function clearFilters() {
    setSearch('')
    setCategory('')
    setLocation('')
    setMonth('')
    setPeriod('all')
  }

  return (
    <section className='mx-auto w-full max-w-7xl space-y-8'>
      <div className='space-y-2'>
        <h2 className='text-2xl font-bold sm:text-3xl'>Encontre um evento</h2>

        <p className='max-w-2xl text-sm text-base-content/60 sm:text-base'>
          Pesquise a programação cultural, religiosa, esportiva e popular de São
          Francisco do Conde.
        </p>
      </div>

      <div className='space-y-5 rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-6'>
        <div className='form-control'>
          <label htmlFor='events-search' className='label'>
            <span className='label-text font-medium'>Buscar eventos</span>
          </label>

          <div className='relative'>
            <Search
              size={19}
              className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40'
            />

            <input
              id='events-search'
              type='search'
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder='Digite o nome, local ou palavra-chave...'
              className='input input-bordered w-full pl-11'
            />

            {search && (
              <button
                type='button'
                onClick={() => setSearch('')}
                className='absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-base-content/50 hover:bg-base-200'
                aria-label='Limpar busca'>
                <X size={17} />
              </button>
            )}
          </div>
        </div>

        <div className='flex items-center gap-2 text-sm font-semibold'>
          <SlidersHorizontal size={17} />
          Filtros
        </div>

        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <div className='form-control min-w-0'>
            <label htmlFor='events-category' className='label'>
              <span className='label-text'>Categoria</span>
            </label>

            <select
              id='events-category'
              className='select select-bordered w-full'
              value={category}
              onChange={event => setCategory(event.target.value)}>
              <option value=''>Todas as categorias</option>

              {categories.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className='form-control min-w-0'>
            <label htmlFor='events-location' className='label'>
              <span className='label-text'>Localidade</span>
            </label>

            <select
              id='events-location'
              className='select select-bordered w-full'
              value={location}
              onChange={event => setLocation(event.target.value)}>
              <option value=''>Todas as localidades</option>

              {locations.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className='form-control min-w-0'>
            <label htmlFor='events-month' className='label'>
              <span className='label-text'>Mês</span>
            </label>

            <select
              id='events-month'
              className='select select-bordered w-full'
              value={month}
              onChange={event => setMonth(event.target.value)}>
              <option value=''>Todos os meses</option>

              {months.map(item => (
                <option key={item} value={item}>
                  {formatMonth(item)}
                </option>
              ))}
            </select>
          </div>

          <div className='form-control min-w-0'>
            <label htmlFor='events-period' className='label'>
              <span className='label-text'>Período</span>
            </label>

            <select
              id='events-period'
              className='select select-bordered w-full'
              value={period}
              onChange={event => setPeriod(event.target.value as PeriodFilter)}>
              <option value='all'>Todos os eventos</option>
              <option value='upcoming'>Próximos eventos</option>
              <option value='past'>Eventos realizados</option>
            </select>
          </div>
        </div>

        <div className='flex flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-4'>
          <p className='text-sm text-base-content/60'>
            {filteredEvents.length}{' '}
            {filteredEvents.length === 1
              ? 'evento encontrado'
              : 'eventos encontrados'}
          </p>

          {hasFilters && (
            <button
              type='button'
              onClick={clearFilters}
              className='btn btn-ghost btn-sm'>
              <X size={15} />
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className='rounded-2xl border border-dashed border-base-300 px-5 py-16 text-center'>
          <CalendarSearch size={38} className='mx-auto text-base-content/30' />

          <h3 className='mt-4 text-lg font-semibold'>
            Nenhum evento encontrado
          </h3>

          <p className='mt-2 text-sm text-base-content/60'>
            Tente alterar sua busca ou remover alguns filtros.
          </p>

          {hasFilters && (
            <button
              type='button'
              onClick={clearFilters}
              className='btn btn-primary btn-sm mt-5'>
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <div className='grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3'>
          {filteredEvents.map(event => {
            const occurrence = getDisplayOccurrence(event)

            return (
              <article
                key={event.id}
                className='group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 transition-shadow hover:shadow-lg'>
                <Link
                  href={`/eventos/${event.slug}`}
                  className='relative block aspect-[16/9] overflow-hidden bg-base-200'
                  aria-label={`Ver detalhes de ${event.title}`}>
                  <img
                    src={
                      event.coverImage?.url ||
                      '/images/placeholders/event-placeholder.svg'
                    }
                    alt={event.coverImage?.alt || event.title}
                    className='size-full object-cover transition-transform duration-500 group-hover:scale-105'
                  />

                  {event.category && (
                    <span className='badge badge-primary absolute left-3 top-3'>
                      {event.category}
                    </span>
                  )}
                </Link>

                <div className='flex flex-1 flex-col p-5'>
                  <h3 className='text-lg font-bold leading-snug'>
                    <Link
                      href={`/eventos/${event.slug}`}
                      className='transition-colors hover:text-primary'>
                      {event.title}
                    </Link>
                  </h3>

                  {event.excerpt && (
                    <p className='mt-2 line-clamp-3 text-sm leading-relaxed text-base-content/65'>
                      {event.excerpt}
                    </p>
                  )}

                  <div className='mt-5 space-y-3 text-sm text-base-content/65'>
                    {occurrence && (
                      <div className='flex items-start gap-2'>
                        <CalendarDays
                          size={17}
                          className='mt-0.5 shrink-0 text-primary'
                        />

                        <span>{formatOccurrenceDate(occurrence)}</span>
                      </div>
                    )}

                    {occurrence?.location && (
                      <div className='flex items-start gap-2'>
                        <MapPin
                          size={17}
                          className='mt-0.5 shrink-0 text-primary'
                        />

                        <span>{occurrence.location}</span>
                      </div>
                    )}

                    {!occurrence && (
                      <p className='text-xs text-base-content/50'>
                        Próxima programação a confirmar.
                      </p>
                    )}
                  </div>

                  <div className='mt-auto pt-6'>
                    <Link
                      href={`/eventos/${event.slug}`}
                      className='btn btn-outline btn-primary btn-sm w-full'>
                      Ver detalhes
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
