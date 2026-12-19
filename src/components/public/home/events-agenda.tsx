'use client'

import {
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  MapPin,
  RotateCcw,
  SlidersHorizontal
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

import type { EventOccurrence, PortalEvent } from '@/types/event'

interface EventsAgendaProps {
  events: PortalEvent[]
  autoplayInterval?: number
}

interface AgendaItem {
  event: PortalEvent
  occurrence: EventOccurrence
}

interface MonthOption {
  value: string
  label: string
  count: number
}

function getLocalDate(value: string) {
  const date = new Date(value)

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bahia',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date)

  const year = parts.find(part => part.type === 'year')?.value
  const month = parts.find(part => part.type === 'month')?.value
  const day = parts.find(part => part.type === 'day')?.value

  return `${year}-${month}-${day}`
}

function getMonthKey(value: string) {
  return getLocalDate(value).slice(0, 7)
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Bahia',
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(new Date(value))
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Bahia',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value))
}

function formatMonth(value: string) {
  const [year, month] = value.split('-').map(Number)

  return new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(year, month - 1, 1, 12)))
}

function formatSelectedDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeZone: 'UTC'
  }).format(new Date(`${value}T12:00:00Z`))
}

export function EventsAgenda({
  events,
  autoplayInterval = 6000
}: EventsAgendaProps) {
  const [selectedMonth, setSelectedMonth] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const allItems = useMemo<AgendaItem[]>(() => {
    return events
      .flatMap(event =>
        event.occurrences
          .filter(occurrence => occurrence.status === 'scheduled')
          .map(occurrence => ({ event, occurrence }))
      )
      .sort(
        (a, b) =>
          new Date(a.occurrence.startsAt).getTime() -
          new Date(b.occurrence.startsAt).getTime()
      )
  }, [events])

  const monthOptions = useMemo<MonthOption[]>(() => {
    const months = new Map<string, number>()

    allItems.forEach(({ occurrence }) => {
      const month = getMonthKey(occurrence.startsAt)
      months.set(month, (months.get(month) ?? 0) + 1)
    })

    return Array.from(months.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([value, count]) => ({
        value,
        label: formatMonth(value),
        count
      }))
  }, [allItems])

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        allItems
          .map(({ event }) => event.category?.trim())
          .filter((category): category is string => Boolean(category))
      )
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'))
  }, [allItems])

  const visibleItems = useMemo(() => {
    return allItems.filter(({ event, occurrence }) => {
      const matchesMonth =
        !selectedMonth || getMonthKey(occurrence.startsAt) === selectedMonth

      const matchesCategory =
        !selectedCategory || event.category === selectedCategory

      const matchesDate =
        !selectedDate || getLocalDate(occurrence.startsAt) === selectedDate

      return matchesMonth && matchesCategory && matchesDate
    })
  }, [allItems, selectedMonth, selectedCategory, selectedDate])

  const hasActiveFilters = Boolean(
    selectedMonth || selectedCategory || selectedDate
  )

  const safeActiveIndex =
    visibleItems.length > 0 ? activeIndex % visibleItems.length : 0

  const activeItem = visibleItems[safeActiveIndex]

  useEffect(() => {
    setActiveIndex(0)
  }, [selectedMonth, selectedCategory, selectedDate])

  useEffect(() => {
    if (hasActiveFilters || visibleItems.length <= 1) return

    const interval = window.setInterval(() => {
      setActiveIndex(current => (current + 1) % visibleItems.length)
    }, autoplayInterval)

    return () => window.clearInterval(interval)
  }, [hasActiveFilters, visibleItems.length, autoplayInterval])

  function showPrevious() {
    if (visibleItems.length <= 1) return

    setActiveIndex(current =>
      current <= 0 ? visibleItems.length - 1 : current - 1
    )
  }

  function showNext() {
    if (visibleItems.length <= 1) return

    setActiveIndex(current =>
      current >= visibleItems.length - 1 ? 0 : current + 1
    )
  }

  function clearFilters() {
    setSelectedMonth('')
    setSelectedCategory('')
    setSelectedDate('')
    setActiveIndex(0)
  }

  return (
    <div className='space-y-7'>
      {/* Filtros da agenda */}
      <div className='rounded-2xl border border-[#173F38]/10 bg-white p-4 shadow-sm sm:p-6'>
        <div className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex items-center gap-2'>
            <div className='flex h-9 w-9 items-center justify-center rounded-full bg-[#173F38]/8 text-[#173F38]'>
              <CalendarRange size={18} />
            </div>

            <div>
              <h3 className='font-semibold text-[#173F38]'>Explore a agenda</h3>
              <p className='text-xs text-[#292A26]/55'>
                Escolha um mês para descobrir o que acontece na cidade.
              </p>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type='button'
              onClick={clearFilters}
              className='inline-flex items-center gap-1.5 self-start text-sm font-medium text-[#173F38] transition hover:text-[#C49A50] sm:self-center'>
              <RotateCcw size={14} />
              Limpar filtros
            </button>
          )}
        </div>

        {/* Seleção de mês */}
        <div>
          <div className='mb-3 flex items-center justify-between'>
            <span className='text-xs font-bold uppercase tracking-[0.14em] text-[#292A26]/50'>
              Eventos por mês
            </span>

            <span className='text-xs text-[#292A26]/45'>
              {allItems.length}{' '}
              {allItems.length === 1 ? 'ocorrência' : 'ocorrências'}
            </span>
          </div>

          <div className='-mx-1 flex gap-2 overflow-x-auto px-1 pb-2'>
            <button
              type='button'
              onClick={() => setSelectedMonth('')}
              aria-pressed={!selectedMonth}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition ${
                !selectedMonth
                  ? 'border-[#173F38] bg-[#173F38] text-white shadow-sm'
                  : 'border-[#173F38]/15 bg-[#F9F6F0] text-[#173F38] hover:border-[#173F38]/40'
              }`}>
              Todos
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  !selectedMonth
                    ? 'bg-white/15 text-white'
                    : 'bg-[#173F38]/8 text-[#173F38]/70'
                }`}>
                {allItems.length}
              </span>
            </button>

            {monthOptions.map(month => {
              const isActive = selectedMonth === month.value

              return (
                <button
                  key={month.value}
                  type='button'
                  onClick={() => setSelectedMonth(month.value)}
                  aria-pressed={isActive}
                  className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium capitalize transition ${
                    isActive
                      ? 'border-[#173F38] bg-[#173F38] text-white shadow-sm'
                      : 'border-[#173F38]/15 bg-[#F9F6F0] text-[#173F38] hover:border-[#173F38]/40'
                  }`}>
                  {month.label}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'bg-[#173F38]/8 text-[#173F38]/70'
                    }`}>
                    {month.count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Filtros complementares */}
        <div className='mt-4 grid gap-3 border-t border-[#173F38]/10 pt-4 sm:grid-cols-2'>
          <div className='form-control'>
            <label
              htmlFor='agenda-category'
              className='mb-1.5 flex items-center gap-2 text-xs font-semibold text-[#292A26]/60'>
              <SlidersHorizontal size={14} />
              Categoria
            </label>

            <select
              id='agenda-category'
              value={selectedCategory}
              onChange={event => setSelectedCategory(event.target.value)}
              className='select select-bordered h-11 min-h-11 w-full border-[#173F38]/15 bg-[#F9F6F0] text-sm text-[#173F38] outline-none focus:border-[#173F38]'>
              <option value=''>Todas as categorias</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className='form-control'>
            <label
              htmlFor='agenda-date'
              className='mb-1.5 flex items-center gap-2 text-xs font-semibold text-[#292A26]/60'>
              <CalendarDays size={14} />
              Data específica
            </label>

            <input
              id='agenda-date'
              type='date'
              value={selectedDate}
              onChange={event => setSelectedDate(event.target.value)}
              className='input input-bordered h-11 min-h-11 w-full border-[#173F38]/15 bg-[#F9F6F0] text-sm text-[#173F38] outline-none focus:border-[#173F38]'
            />
          </div>
        </div>

        {hasActiveFilters && (
          <div className='mt-4 flex flex-wrap items-center gap-2 text-xs text-[#292A26]/60'>
            <span>Filtros aplicados:</span>

            {selectedMonth && (
              <span className='rounded-full bg-[#173F38]/8 px-3 py-1.5 font-medium capitalize text-[#173F38]'>
                {formatMonth(selectedMonth)}
              </span>
            )}

            {selectedCategory && (
              <span className='rounded-full bg-[#173F38]/8 px-3 py-1.5 font-medium text-[#173F38]'>
                {selectedCategory}
              </span>
            )}

            {selectedDate && (
              <span className='rounded-full bg-[#173F38]/8 px-3 py-1.5 font-medium text-[#173F38]'>
                {formatSelectedDate(selectedDate)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Resultado dos filtros */}
      {visibleItems.length === 0 ? (
        <div className='rounded-2xl border border-[#173F38]/10 bg-white px-5 py-12 text-center shadow-sm'>
          <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#173F38]/8 text-[#173F38]/50'>
            <CalendarDays size={30} />
          </div>

          <h3 className='text-lg font-semibold text-[#173F38]'>
            Nenhum evento encontrado
          </h3>

          <p className='mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#292A26]/60'>
            Não encontramos eventos para os filtros selecionados. Experimente
            consultar outro mês ou categoria.
          </p>

          <button
            type='button'
            onClick={clearFilters}
            className='mt-5 inline-flex items-center gap-2 rounded-full bg-[#173F38] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#244A68]'>
            <RotateCcw size={15} />
            Ver agenda completa
          </button>
        </div>
      ) : (
        <>
          <article className='overflow-hidden rounded-2xl border border-[#173F38]/10 bg-white shadow-sm'>
            <div className='grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]'>
              <figure className='min-h-64 bg-[#E5DCCB] md:min-h-full'>
                {activeItem.event.coverImage?.url ? (
                  <img
                    src={activeItem.event.coverImage.url}
                    alt={
                      activeItem.event.coverImage.alt || activeItem.event.title
                    }
                    className='h-full min-h-64 w-full object-cover md:min-h-[390px]'
                  />
                ) : (
                  <div className='flex min-h-64 w-full items-center justify-center text-[#173F38]/30 md:min-h-[390px]'>
                    <CalendarDays size={56} />
                  </div>
                )}
              </figure>

              <div className='flex flex-col justify-center gap-4 p-6 sm:p-8'>
                <div className='flex flex-wrap items-center gap-2'>
                  <span className='rounded-full bg-[#173F38]/8 px-3 py-1 text-xs font-semibold text-[#173F38]'>
                    {activeItem.event.category}
                  </span>

                  {selectedMonth && (
                    <span className='rounded-full bg-[#C49A50]/15 px-3 py-1 text-xs font-medium capitalize text-[#8A682D]'>
                      {formatMonth(selectedMonth)}
                    </span>
                  )}
                </div>

                <div>
                  <p className='mb-2 flex items-center gap-2 text-sm font-medium capitalize text-[#C49A50]'>
                    <CalendarDays size={16} />
                    {formatDate(activeItem.occurrence.startsAt)}
                  </p>

                  <h3 className='text-2xl font-bold leading-tight text-[#173F38] sm:text-3xl'>
                    {activeItem.event.title}
                  </h3>
                </div>

                {activeItem.event.excerpt && (
                  <p className='leading-relaxed text-[#292A26]/70'>
                    {activeItem.event.excerpt}
                  </p>
                )}

                {activeItem.event.description && !activeItem.event.excerpt && (
                  <p className='leading-relaxed text-[#292A26]/70'>
                    {activeItem.event.description}
                  </p>
                )}

                <div className='space-y-2 border-t border-[#173F38]/10 pt-4'>
                  <p className='flex items-start gap-2 text-sm text-[#292A26]/70'>
                    <MapPin
                      size={17}
                      className='mt-0.5 shrink-0 text-[#C49A50]'
                    />
                    <span>{activeItem.occurrence.location}</span>
                  </p>

                  <p className='flex items-center gap-2 text-sm text-[#292A26]/70'>
                    <CalendarDays
                      size={17}
                      className='shrink-0 text-[#C49A50]'
                    />
                    <span>
                      Às {formatTime(activeItem.occurrence.startsAt)}
                      {activeItem.occurrence.endsAt &&
                        ` até ${formatTime(activeItem.occurrence.endsAt)}`}
                    </span>
                  </p>

                  {activeItem.event.organizer && (
                    <p className='text-sm text-[#292A26]/60'>
                      Organização: {activeItem.event.organizer}
                    </p>
                  )}

                  {activeItem.occurrence.notes && (
                    <p className='text-sm text-[#292A26]/60'>
                      {activeItem.occurrence.notes}
                    </p>
                  )}
                </div>

                <div className='mt-2'>
                  <Link
                    href={`/eventos/${activeItem.event.slug}`}
                    className='inline-flex items-center gap-2 rounded-full bg-[#173F38] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#244A68]'>
                    Conhecer evento
                    <ChevronRight size={17} />
                  </Link>
                </div>
              </div>
            </div>
          </article>

          {/* Navegação entre eventos */}
          <div className='flex flex-wrap items-center gap-3'>
            <span className='mr-auto text-sm text-[#292A26]/60'>
              {visibleItems.length}{' '}
              {visibleItems.length === 1
                ? 'ocorrência encontrada'
                : 'ocorrências encontradas'}
              {selectedDate && ` em ${formatSelectedDate(selectedDate)}`}
            </span>

            <div className='join'>
              <button
                type='button'
                className='btn btn-outline btn-sm join-item border-[#173F38]/20 text-[#173F38] hover:border-[#173F38] hover:bg-[#173F38] hover:text-white'
                onClick={showPrevious}
                disabled={visibleItems.length <= 1}
                aria-label='Evento anterior'>
                <ChevronLeft size={18} />
              </button>

              <button
                type='button'
                className='btn btn-outline btn-sm join-item border-[#173F38]/20 text-[#173F38] hover:border-[#173F38] hover:bg-[#173F38] hover:text-white'
                onClick={showNext}
                disabled={visibleItems.length <= 1}
                aria-label='Próximo evento'>
                <ChevronRight size={18} />
              </button>
            </div>

            <span className='rounded-full bg-[#173F38]/8 px-3 py-1.5 text-xs font-semibold tabular-nums text-[#173F38]'>
              {safeActiveIndex + 1} / {visibleItems.length}
            </span>
          </div>
        </>
      )}
    </div>
  )
}
