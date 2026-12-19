'use client'

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X
} from 'lucide-react'
import { useMemo, useState } from 'react'

import { EventCard } from '@/components/public/events/event-card'
import type { EventOccurrence, PortalEvent } from '@/types/event'

interface AgendaItem {
  event: PortalEvent
  occurrence: EventOccurrence
}

interface EventsListProps {
  items: AgendaItem[]
}

interface MonthOption {
  key: string
  label: string
}

interface MonthGroup {
  key: string
  label: string
  items: AgendaItem[]
}

const TIME_ZONE = 'America/Bahia'

function getDateParts(value: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date(value))

  return {
    year: parts.find(part => part.type === 'year')?.value ?? '',
    month: parts.find(part => part.type === 'month')?.value ?? ''
  }
}

function getMonthKey(value: string) {
  const { year, month } = getDateParts(value)
  return `${year}-${month}`
}

function formatMonthLabel(value: string, includeYear = true) {
  const date = new Date(`${value}-01T12:00:00Z`)

  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: TIME_ZONE,
    month: 'long',
    ...(includeYear ? { year: 'numeric' as const } : {})
  }).format(date)
}

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim()
}

function getSearchableContent({ event, occurrence }: AgendaItem) {
  return normalizeText(
    [
      event.title,
      event.description,
      event.excerpt,
      event.category,
      event.organizer,
      occurrence.location,
      occurrence.address,
      occurrence.notes
    ]
      .filter(Boolean)
      .join(' ')
  )
}

export function EventsList({ items }: EventsListProps) {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedMonth, setSelectedMonth] = useState(() =>
    items.length > 0 ? getMonthKey(items[0].occurrence.startsAt) : 'all'
  )

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        items
          .map(({ event }) => event.category?.trim())
          .filter((category): category is string => Boolean(category))
      )
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'))
  }, [items])

  const months = useMemo<MonthOption[]>(() => {
    const uniqueMonths = Array.from(
      new Set(items.map(({ occurrence }) => getMonthKey(occurrence.startsAt)))
    )

    return uniqueMonths.map(key => ({
      key,
      label: formatMonthLabel(key)
    }))
  }, [items])

  const filteredItems = useMemo(() => {
    const normalizedSearch = normalizeText(search)

    return items.filter(({ event, occurrence }) => {
      const matchesMonth =
        selectedMonth === 'all' ||
        getMonthKey(occurrence.startsAt) === selectedMonth

      const matchesCategory =
        selectedCategory === 'all' || event.category === selectedCategory

      const matchesSearch =
        !normalizedSearch ||
        getSearchableContent({ event, occurrence }).includes(normalizedSearch)

      return matchesMonth && matchesCategory && matchesSearch
    })
  }, [items, search, selectedCategory, selectedMonth])

  const groupedItems = useMemo<MonthGroup[]>(() => {
    const groups = new Map<string, AgendaItem[]>()

    filteredItems.forEach(item => {
      const key = getMonthKey(item.occurrence.startsAt)
      const currentItems = groups.get(key) ?? []

      currentItems.push(item)
      groups.set(key, currentItems)
    })

    return Array.from(groups.entries()).map(([key, groupItems]) => ({
      key,
      label: formatMonthLabel(key),
      items: groupItems
    }))
  }, [filteredItems])

  const selectedMonthIndex = months.findIndex(
    month => month.key === selectedMonth
  )

  function navigateMonth(direction: -1 | 1) {
    if (selectedMonthIndex === -1) return

    const nextIndex = selectedMonthIndex + direction

    if (nextIndex < 0 || nextIndex >= months.length) return

    setSelectedMonth(months[nextIndex].key)
  }

  function clearFilters() {
    setSearch('')
    setSelectedCategory('all')
    setSelectedMonth('all')
  }

  const hasActiveFilters =
    search.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedMonth !== 'all'

  return (
    <div className='space-y-8'>
      {/* Busca */}
      <div className='rounded-2xl border border-[#173F38]/10 bg-white p-4 shadow-sm sm:p-5'>
        <div className='flex flex-col gap-4 lg:flex-row lg:items-center'>
          <div className='relative flex-1'>
            <Search
              size={19}
              className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#173F38]/45'
            />

            <input
              type='search'
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder='Buscar evento, local ou organização...'
              aria-label='Buscar eventos'
              className='h-12 w-full rounded-xl border border-[#173F38]/15 bg-[#F9F6F0]/60 pl-12 pr-11 text-sm text-[#292A26] outline-none transition placeholder:text-[#292A26]/40 focus:border-[#C49A50] focus:bg-white focus:ring-2 focus:ring-[#C49A50]/15'
            />

            {search && (
              <button
                type='button'
                onClick={() => setSearch('')}
                aria-label='Limpar busca'
                className='absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#292A26]/50 transition hover:bg-[#173F38]/5 hover:text-[#173F38]'>
                <X size={17} />
              </button>
            )}
          </div>

          <div className='flex items-center gap-2 text-sm text-[#292A26]/55'>
            <SlidersHorizontal size={17} />
            <span>
              {filteredItems.length}{' '}
              {filteredItems.length === 1 ? 'ocorrência' : 'ocorrências'}
            </span>
          </div>
        </div>

        {/* Categorias */}
        {categories.length > 0 && (
          <div className='mt-5 border-t border-[#173F38]/10 pt-4'>
            <p className='mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[#292A26]/50'>
              Explorar por categoria
            </p>

            <div className='flex flex-wrap gap-2'>
              <button
                type='button'
                onClick={() => setSelectedCategory('all')}
                aria-pressed={selectedCategory === 'all'}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  selectedCategory === 'all'
                    ? 'border-[#173F38] bg-[#173F38] text-white'
                    : 'border-[#173F38]/15 bg-white text-[#173F38] hover:border-[#173F38]/40 hover:bg-[#F9F6F0]'
                }`}>
                Todas
              </button>

              {categories.map(category => {
                const isSelected = selectedCategory === category

                return (
                  <button
                    key={category}
                    type='button'
                    onClick={() =>
                      setSelectedCategory(isSelected ? 'all' : category)
                    }
                    aria-pressed={isSelected}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      isSelected
                        ? 'border-[#C49A50] bg-[#C49A50] text-white'
                        : 'border-[#173F38]/15 bg-white text-[#173F38] hover:border-[#C49A50]/60 hover:bg-[#F9F6F0]'
                    }`}>
                    {category}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Navegação mensal */}
      {months.length > 0 && (
        <div className='space-y-3'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <div>
              <p className='text-xs font-bold uppercase tracking-[0.16em] text-[#C49A50]'>
                Calendário
              </p>

              <h3 className='mt-1 text-xl font-semibold capitalize text-[#173F38]'>
                Explore por mês
              </h3>
            </div>

            <div className='flex items-center gap-2'>
              <button
                type='button'
                onClick={() => navigateMonth(-1)}
                disabled={selectedMonthIndex <= 0}
                aria-label='Mês anterior'
                className='flex h-9 w-9 items-center justify-center rounded-full border border-[#173F38]/15 text-[#173F38] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-30'>
                <ChevronLeft size={18} />
              </button>

              <button
                type='button'
                onClick={() => navigateMonth(1)}
                disabled={
                  selectedMonthIndex === -1 ||
                  selectedMonthIndex >= months.length - 1
                }
                aria-label='Próximo mês'
                className='flex h-9 w-9 items-center justify-center rounded-full border border-[#173F38]/15 text-[#173F38] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-30'>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className='flex gap-2 overflow-x-auto pb-2'>
            <button
              type='button'
              onClick={() => setSelectedMonth('all')}
              aria-pressed={selectedMonth === 'all'}
              className={`min-w-fit rounded-xl border px-4 py-3 text-left transition ${
                selectedMonth === 'all'
                  ? 'border-[#173F38] bg-[#173F38] text-white'
                  : 'border-[#173F38]/10 bg-white text-[#173F38] hover:border-[#173F38]/35'
              }`}>
              <span className='block text-xs font-semibold'>Agenda</span>
              <span className='mt-1 block text-[11px] opacity-70'>
                Todos os meses
              </span>
            </button>

            {months.map(month => {
              const isSelected = selectedMonth === month.key
              const monthCount = items.filter(
                ({ occurrence }) =>
                  getMonthKey(occurrence.startsAt) === month.key
              ).length

              return (
                <button
                  key={month.key}
                  type='button'
                  onClick={() => setSelectedMonth(month.key)}
                  aria-pressed={isSelected}
                  className={`min-w-fit rounded-xl border px-4 py-3 text-left transition ${
                    isSelected
                      ? 'border-[#C49A50] bg-[#C49A50] text-white'
                      : 'border-[#173F38]/10 bg-white text-[#173F38] hover:border-[#C49A50]/60'
                  }`}>
                  <span className='block text-xs font-semibold capitalize'>
                    {formatMonthLabel(month.key, false)}
                  </span>

                  <span className='mt-1 block text-[11px] opacity-70'>
                    {month.key.slice(0, 4)} · {monthCount}{' '}
                    {monthCount === 1 ? 'evento' : 'eventos'}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Resultado */}
      {filteredItems.length === 0 ? (
        <div className='rounded-2xl border border-[#173F38]/10 bg-white px-6 py-14 text-center'>
          <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F9F6F0] text-[#C49A50]'>
            <CalendarDays size={30} />
          </div>

          <h3 className='mt-5 text-xl font-semibold text-[#173F38]'>
            {items.length === 0
              ? 'Não há eventos programados no momento'
              : 'Nenhum evento encontrado'}
          </h3>

          <p className='mx-auto mt-2 max-w-lg text-sm leading-6 text-[#292A26]/60'>
            {items.length === 0
              ? 'Novas programações serão divulgadas nesta página. Volte em breve para acompanhar a agenda.'
              : 'Não encontramos eventos com os filtros selecionados. Experimente outro mês, categoria ou termo de busca.'}
          </p>

          {items.length > 0 && hasActiveFilters && (
            <button
              type='button'
              onClick={clearFilters}
              className='mt-6 inline-flex items-center gap-2 rounded-full border border-[#173F38]/20 px-5 py-2.5 text-sm font-semibold text-[#173F38] transition hover:bg-[#F9F6F0]'>
              <RotateCcw size={15} />
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <div className='space-y-10'>
          {groupedItems.map(group => (
            <section key={group.key} aria-labelledby={`month-${group.key}`}>
              <div className='mb-5 flex items-center gap-3'>
                <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#173F38] text-white'>
                  <CalendarDays size={19} />
                </div>

                <div>
                  <h3
                    id={`month-${group.key}`}
                    className='text-lg font-bold capitalize text-[#173F38]'>
                    {group.label}
                  </h3>

                  <p className='text-xs text-[#292A26]/55'>
                    {group.items.length}{' '}
                    {group.items.length === 1
                      ? 'ocorrência na agenda'
                      : 'ocorrências na agenda'}
                  </p>
                </div>

                <div className='h-px flex-1 bg-[#173F38]/10' />
              </div>

              <div className='space-y-5'>
                {group.items.map(({ event, occurrence }) => (
                  <EventCard
                    key={`${event.id}-${occurrence.id}`}
                    event={event}
                    occurrence={occurrence}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {filteredItems.length > 0 && hasActiveFilters && (
        <div className='flex justify-center border-t border-[#173F38]/10 pt-6'>
          <button
            type='button'
            onClick={clearFilters}
            className='inline-flex items-center gap-2 text-sm font-semibold text-[#173F38]/65 transition hover:text-[#C49A50]'>
            <RotateCcw size={15} />
            Limpar filtros e ver toda a agenda
          </button>
        </div>
      )}
    </div>
  )
}
