'use client'

import { useMemo, useState } from 'react'

import {
  CalendarDays,
  Filter,
  MapPin,
  Pencil,
  Search,
  SlidersHorizontal,
  Star,
  Trash2,
  X
} from 'lucide-react'

import type { PortalEvent } from '@/types/event'

type StatusFilter = 'all' | 'published' | 'draft' | 'archived'
type FeaturedFilter = 'all' | 'featured' | 'normal'

interface EventListProps {
  events: PortalEvent[]
  loading: boolean
  onEdit: (event: PortalEvent) => void
  onDelete: (event: PortalEvent) => void
}

const MONTHS = [
  { value: '1', label: 'Janeiro' },
  { value: '2', label: 'Fevereiro' },
  { value: '3', label: 'Março' },
  { value: '4', label: 'Abril' },
  { value: '5', label: 'Maio' },
  { value: '6', label: 'Junho' },
  { value: '7', label: 'Julho' },
  { value: '8', label: 'Agosto' },
  { value: '9', label: 'Setembro' },
  { value: '10', label: 'Outubro' },
  { value: '11', label: 'Novembro' },
  { value: '12', label: 'Dezembro' }
]

const inputClass = 'input input-bordered w-full min-w-0 max-w-full'
const selectClass = 'select select-bordered w-full min-w-0 max-w-full'

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function getEventSearchText(event: PortalEvent) {
  const locations = (event.occurrences ?? [])
    .map(occurrence => occurrence.location)
    .join(' ')

  const addresses = (event.occurrences ?? [])
    .map(occurrence => occurrence.address)
    .join(' ')

  return normalizeText(
    [
      event.title,
      event.slug,
      event.excerpt,
      event.description,
      event.category,
      event.organizer,
      event.organizationContact,
      locations,
      addresses
    ]
      .filter(Boolean)
      .join(' ')
  )
}

function getEventDate(event: PortalEvent) {
  return (event.occurrences ?? [])
    .filter(
      occurrence =>
        occurrence.startsAt &&
        !Number.isNaN(new Date(occurrence.startsAt).getTime())
    )
    .sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    )[0]
}

function eventHasMonth(event: PortalEvent, month: number) {
  return (event.occurrences ?? []).some(occurrence => {
    if (!occurrence.startsAt) return false

    const date = new Date(occurrence.startsAt)

    return !Number.isNaN(date.getTime()) && date.getMonth() + 1 === month
  })
}

export function EventList({
  events,
  loading,
  onEdit,
  onDelete
}: EventListProps) {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [featuredFilter, setFeaturedFilter] = useState<FeaturedFilter>('all')
  const [monthFilter, setMonthFilter] = useState('')

  const availableCategories = useMemo(() => {
    return Array.from(
      new Set(
        events
          .map(event => event.category?.trim())
          .filter((category): category is string => Boolean(category))
      )
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'))
  }, [events])

  const filteredEvents = useMemo(() => {
    const normalizedSearch = normalizeText(search)
    const selectedMonth = monthFilter ? Number(monthFilter) : null

    return events
      .filter(event => {
        if (
          normalizedSearch &&
          !getEventSearchText(event).includes(normalizedSearch)
        ) {
          return false
        }

        if (categoryFilter && event.category !== categoryFilter) {
          return false
        }

        if (statusFilter !== 'all' && event.status !== statusFilter) {
          return false
        }

        if (featuredFilter === 'featured' && !event.featured) {
          return false
        }

        if (featuredFilter === 'normal' && event.featured) {
          return false
        }

        if (selectedMonth && !eventHasMonth(event, selectedMonth)) {
          return false
        }

        return true
      })
      .sort((a, b) => {
        if (a.featured !== b.featured) {
          return Number(b.featured) - Number(a.featured)
        }

        if (a.featured && b.featured) {
          const orderDifference =
            (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0)

          if (orderDifference !== 0) return orderDifference
        }

        const dateA = getEventDate(a)
        const dateB = getEventDate(b)

        const timestampA = dateA
          ? new Date(dateA.startsAt).getTime()
          : Number.MAX_SAFE_INTEGER

        const timestampB = dateB
          ? new Date(dateB.startsAt).getTime()
          : Number.MAX_SAFE_INTEGER

        return timestampA - timestampB
      })
  }, [
    events,
    search,
    categoryFilter,
    statusFilter,
    featuredFilter,
    monthFilter
  ])

  const hasActiveFilters = Boolean(
    search ||
    categoryFilter ||
    statusFilter !== 'all' ||
    featuredFilter !== 'all' ||
    monthFilter
  )

  function clearFilters() {
    setSearch('')
    setCategoryFilter('')
    setStatusFilter('all')
    setFeaturedFilter('all')
    setMonthFilter('')
  }

  return (
    <section className='min-w-0 space-y-5'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h2 className='text-xl font-bold'>Eventos cadastrados</h2>

          <p className='text-sm text-base-content/60'>
            {filteredEvents.length} de {events.length}{' '}
            {events.length === 1 ? 'evento' : 'eventos'}
          </p>
        </div>
      </div>

      {/* BUSCA E FILTROS */}
      <div className='card min-w-0 border border-base-300 bg-base-100'>
        <div className='card-body min-w-0 gap-5 p-4 sm:p-5'>
          <div className='flex items-center gap-2'>
            <SlidersHorizontal size={18} className='text-primary' />

            <h3 className='font-semibold'>Buscar e filtrar eventos</h3>
          </div>

          <div className='form-control min-w-0'>
            <label className='label' htmlFor='admin-events-search'>
              <span className='label-text font-medium'>Busca</span>
            </label>

            <div className='relative'>
              <Search
                size={18}
                className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40'
              />

              <input
                id='admin-events-search'
                type='search'
                className={`${inputClass} pl-10 pr-10`}
                placeholder='Buscar por nome, descrição, organização ou local...'
                value={search}
                onChange={event => setSearch(event.target.value)}
              />

              {search && (
                <button
                  type='button'
                  className='absolute right-3 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content'
                  onClick={() => setSearch('')}
                  aria-label='Limpar busca'>
                  <X size={17} />
                </button>
              )}
            </div>
          </div>

          <div className='grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            <div className='form-control min-w-0'>
              <label className='label' htmlFor='admin-events-category'>
                <span className='label-text'>Categoria</span>
              </label>

              <select
                id='admin-events-category'
                className={selectClass}
                value={categoryFilter}
                onChange={event => setCategoryFilter(event.target.value)}>
                <option value=''>Todas as categorias</option>

                {availableCategories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='admin-events-month'>
                <span className='label-text'>Mês do evento</span>
              </label>

              <select
                id='admin-events-month'
                className={selectClass}
                value={monthFilter}
                onChange={event => setMonthFilter(event.target.value)}>
                <option value=''>Todos os meses</option>

                {MONTHS.map(month => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='admin-events-status'>
                <span className='label-text'>Status</span>
              </label>

              <select
                id='admin-events-status'
                className={selectClass}
                value={statusFilter}
                onChange={event =>
                  setStatusFilter(event.target.value as StatusFilter)
                }>
                <option value='all'>Todos os status</option>
                <option value='published'>Publicados</option>
                <option value='draft'>Rascunhos</option>
                <option value='archived'>Arquivados</option>
              </select>
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='admin-events-featured'>
                <span className='label-text'>Destaque</span>
              </label>

              <select
                id='admin-events-featured'
                className={selectClass}
                value={featuredFilter}
                onChange={event =>
                  setFeaturedFilter(event.target.value as FeaturedFilter)
                }>
                <option value='all'>Todos</option>
                <option value='featured'>Em destaque</option>
                <option value='normal'>Sem destaque</option>
              </select>
            </div>
          </div>

          <div className='flex flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-4'>
            <div className='flex items-center gap-2 text-sm text-base-content/60'>
              <Filter size={15} />

              <span>
                {filteredEvents.length}{' '}
                {filteredEvents.length === 1
                  ? 'resultado encontrado'
                  : 'resultados encontrados'}
              </span>
            </div>

            {hasActiveFilters && (
              <button
                type='button'
                className='btn btn-ghost btn-sm'
                onClick={clearFilters}>
                <X size={15} />
                Limpar filtros
              </button>
            )}
          </div>
        </div>
      </div>

      {/* RESULTADOS */}
      {loading ? (
        <div className='flex justify-center py-16'>
          <span className='loading loading-spinner loading-lg text-primary' />
        </div>
      ) : events.length === 0 ? (
        <div className='card border border-base-300 bg-base-100'>
          <div className='card-body items-center py-12 text-center'>
            <CalendarDays size={30} className='text-base-content/40' />

            <h3 className='text-lg font-semibold'>Nenhum evento cadastrado</h3>

            <p className='text-sm text-base-content/60'>
              Cadastre o primeiro evento para começar.
            </p>
          </div>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className='rounded-xl border border-dashed border-base-300 px-4 py-12 text-center'>
          <Search size={30} className='mx-auto text-base-content/40' />

          <h3 className='mt-3 font-semibold'>Nenhum evento encontrado</h3>

          <p className='mt-1 text-sm text-base-content/60'>
            Tente alterar sua busca ou os filtros selecionados.
          </p>

          <button
            type='button'
            className='btn btn-primary btn-sm mt-4'
            onClick={clearFilters}>
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className='space-y-3'>
          {filteredEvents.map(event => (
            <article
              key={event.id}
              className='card min-w-0 overflow-hidden border border-base-300 bg-base-100'>
              <div className='card-body min-w-0 p-4'>
                <div className='flex min-w-0 flex-col gap-4 sm:flex-row'>
                  {event.coverImage?.url ? (
                    <img
                      src={event.coverImage.url}
                      alt={event.coverImage.alt || event.title}
                      className='aspect-video w-full rounded-lg bg-base-200 object-cover sm:w-48'
                    />
                  ) : (
                    <img
                      src='/images/placeholders/event-placeholder.svg'
                      alt='Imagem não cadastrada'
                      className='aspect-video w-full rounded-lg bg-base-200 object-cover sm:w-48'
                    />
                  )}

                  <div className='min-w-0 flex-1'>
                    <div className='mb-2 flex flex-wrap items-center gap-2'>
                      <span
                        className={`badge ${
                          event.status === 'published'
                            ? 'badge-success'
                            : event.status === 'archived'
                              ? 'badge-ghost'
                              : 'badge-warning'
                        }`}>
                        {event.status === 'published'
                          ? 'Publicado'
                          : event.status === 'archived'
                            ? 'Arquivado'
                            : 'Rascunho'}
                      </span>

                      {event.category && (
                        <span className='badge badge-outline'>
                          {event.category}
                        </span>
                      )}

                      {event.featured && (
                        <span className='badge badge-primary gap-1'>
                          <Star size={11} />
                          Destaque
                        </span>
                      )}
                    </div>

                    <h3 className='break-words text-lg font-bold'>
                      {event.title}
                    </h3>

                    {event.excerpt && (
                      <p className='mt-1 line-clamp-2 text-sm text-base-content/60'>
                        {event.excerpt}
                      </p>
                    )}

                    <div className='mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-base-content/50'>
                      <span>
                        {(event.gallery?.length ?? 0) +
                          (event.coverImage?.url ? 1 : 0)}{' '}
                        imagens
                      </span>

                      <span>
                        {event.occurrences?.length ?? 0}{' '}
                        {(event.occurrences?.length ?? 0) === 1
                          ? 'ocorrência'
                          : 'ocorrências'}
                      </span>

                      {event.organizer && (
                        <span>Organização: {event.organizer}</span>
                      )}
                    </div>

                    {event.occurrences?.[0]?.location && (
                      <p className='mt-2 flex items-center gap-1 text-xs text-base-content/60'>
                        <MapPin size={13} />
                        {event.occurrences[0].location}
                      </p>
                    )}
                  </div>

                  <div className='flex shrink-0 gap-2 sm:flex-col sm:justify-center'>
                    <button
                      type='button'
                      className='btn btn-sm btn-outline'
                      onClick={() => onEdit(event)}>
                      <Pencil size={15} />
                      Editar
                    </button>

                    <button
                      type='button'
                      className='btn btn-sm btn-error btn-outline'
                      onClick={() => onDelete(event)}>
                      <Trash2 size={15} />
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
