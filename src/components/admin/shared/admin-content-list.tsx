'use client'

import {
  Image as ImageIcon,
  MapPin,
  Pencil,
  Search,
  Star,
  Trash2,
  X
} from 'lucide-react'
import { useMemo, useState } from 'react'

import type { ContentStatus, MediaAsset } from '@/types/content'

type ContentListItem = {
  id: string
  title: string
  slug: string
  excerpt: string
  category: string
  status: ContentStatus
  featured: boolean
  coverImage?: MediaAsset | null
  gallery?: MediaAsset[]
  neighborhood?: string
  location?: {
    neighborhood?: string
    address?: string
  }
  visitingStatus?: string
}

type FilterOption = {
  value: string
  label: string
}

type Props<T extends ContentListItem> = {
  title: string
  items: T[]
  loading: boolean
  categoryOptions: FilterOption[]
  visitingOptions?: FilterOption[]
  onEdit: (item: T) => void
  onDelete: (item: T) => void
}

const STATUS_LABELS: Record<ContentStatus, string> = {
  draft: 'Rascunho',
  published: 'Publicado',
  archived: 'Arquivado'
}

function statusClass(status: ContentStatus) {
  if (status === 'published') return 'badge-success'
  if (status === 'archived') return 'badge-warning'
  return 'badge-ghost'
}

export function AdminContentImage({
  src,
  alt,
  className = ''
}: {
  src?: string | null
  alt?: string
  className?: string
}) {
  const [failed, setFailed] = useState(false)

  const placeholder = '/images/content-placeholder.svg'

  return (
    <img
      src={!src || failed ? placeholder : src}
      alt={alt || 'Imagem indisponível'}
      className={className}
      onError={() => setFailed(true)}
    />
  )
}

export function AdminContentList<T extends ContentListItem>({
  title,
  items,
  loading,
  categoryOptions,
  visitingOptions,
  onEdit,
  onDelete
}: Props<T>) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [category, setCategory] = useState('all')
  const [featured, setFeatured] = useState('all')
  const [visiting, setVisiting] = useState('all')

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('pt-BR')

    return items.filter(item => {
      const location = item.location?.neighborhood || item.neighborhood || ''
      const address = item.location?.address || ''

      const matchesSearch =
        !normalizedSearch ||
        [
          item.title,
          item.slug,
          item.excerpt,
          item.category,
          location,
          address
        ].some(value =>
          String(value || '')
            .toLocaleLowerCase('pt-BR')
            .includes(normalizedSearch)
        )

      const matchesStatus = status === 'all' || item.status === status
      const matchesCategory = category === 'all' || item.category === category

      const matchesFeatured =
        featured === 'all' ||
        (featured === 'yes' && item.featured) ||
        (featured === 'no' && !item.featured)

      const matchesVisiting =
        visiting === 'all' || item.visitingStatus === visiting

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesFeatured &&
        matchesVisiting
      )
    })
  }, [items, search, status, category, featured, visiting])

  function clearFilters() {
    setSearch('')
    setStatus('all')
    setCategory('all')
    setFeatured('all')
    setVisiting('all')
  }

  const hasFilters =
    search !== '' ||
    status !== 'all' ||
    category !== 'all' ||
    featured !== 'all' ||
    visiting !== 'all'

  return (
    <section className='min-w-0 space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h2 className='text-xl font-bold'>{title}</h2>

        <div className='flex flex-wrap gap-2'>
          <span className='badge badge-neutral'>{items.length} registros</span>
          <span className='badge badge-outline'>
            {filteredItems.length} encontrados
          </span>
        </div>
      </div>

      <div className='card border border-base-300 bg-base-100'>
        <div className='card-body min-w-0 gap-4 p-4'>
          <div className='relative min-w-0'>
            <Search
              size={18}
              className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40'
            />
            <input
              type='search'
              className='input input-bordered w-full pl-10'
              placeholder='Buscar por nome, descrição, categoria ou localidade...'
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <div className='grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            <label className='form-control min-w-0'>
              <span className='label-text mb-1 text-xs font-medium'>
                Status de publicação
              </span>
              <select
                className='select select-bordered w-full'
                value={status}
                onChange={event => setStatus(event.target.value)}>
                <option value='all'>Todos os status</option>
                <option value='published'>Publicado</option>
                <option value='draft'>Rascunho</option>
                <option value='archived'>Arquivado</option>
              </select>
            </label>

            <label className='form-control min-w-0'>
              <span className='label-text mb-1 text-xs font-medium'>
                Categoria
              </span>
              <select
                className='select select-bordered w-full'
                value={category}
                onChange={event => setCategory(event.target.value)}>
                <option value='all'>Todas as categorias</option>
                {categoryOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className='form-control min-w-0'>
              <span className='label-text mb-1 text-xs font-medium'>
                Destaque na página inicial
              </span>
              <select
                className='select select-bordered w-full'
                value={featured}
                onChange={event => setFeatured(event.target.value)}>
                <option value='all'>Todos</option>
                <option value='yes'>Em destaque</option>
                <option value='no'>Sem destaque</option>
              </select>
            </label>

            {visitingOptions && (
              <label className='form-control min-w-0'>
                <span className='label-text mb-1 text-xs font-medium'>
                  Situação de visitação
                </span>
                <select
                  className='select select-bordered w-full'
                  value={visiting}
                  onChange={event => setVisiting(event.target.value)}>
                  <option value='all'>Todas as situações</option>
                  {visitingOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {hasFilters && (
            <div className='flex justify-end'>
              <button
                type='button'
                className='btn btn-ghost btn-sm'
                onClick={clearFilters}>
                <X size={15} />
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className='flex justify-center py-12'>
          <span className='loading loading-spinner loading-lg text-primary' />
        </div>
      ) : items.length === 0 ? (
        <div className='card border border-dashed border-base-300 bg-base-100'>
          <div className='card-body items-center py-12 text-center'>
            <ImageIcon size={36} className='text-base-content/40' />
            <h3 className='card-title'>Nenhum registro cadastrado</h3>
            <p className='text-sm text-base-content/60'>
              Utilize o formulário acima para adicionar o primeiro registro.
            </p>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className='card border border-dashed border-base-300 bg-base-100'>
          <div className='card-body items-center py-12 text-center'>
            <Search size={34} className='text-base-content/40' />
            <h3 className='card-title'>Nenhum resultado encontrado</h3>
            <p className='text-sm text-base-content/60'>
              Tente alterar os termos da busca ou os filtros selecionados.
            </p>
            <button
              type='button'
              className='btn btn-outline btn-sm mt-2'
              onClick={clearFilters}>
              Limpar filtros
            </button>
          </div>
        </div>
      ) : (
        <div className='grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
          {filteredItems.map(item => {
            const location = item.location?.neighborhood || item.neighborhood

            return (
              <article
                key={item.id}
                className='card min-w-0 overflow-hidden border border-base-300 bg-base-100'>
                <figure className='aspect-video w-full bg-base-200'>
                  <AdminContentImage
                    src={item.coverImage?.url}
                    alt={item.coverImage?.alt || item.title}
                    className='h-full w-full object-cover'
                  />
                </figure>

                <div className='card-body min-w-0 gap-3 p-4 sm:p-5'>
                  <div className='flex flex-wrap gap-2'>
                    <span className={`badge ${statusClass(item.status)}`}>
                      {STATUS_LABELS[item.status]}
                    </span>

                    {item.featured && (
                      <span className='badge badge-primary gap-1'>
                        <Star size={12} />
                        Destaque
                      </span>
                    )}

                    <span className='badge badge-outline'>
                      {(item.gallery?.length ?? 0) + (item.coverImage ? 1 : 0)}{' '}
                      fotos
                    </span>
                  </div>

                  <h3 className='card-title break-words'>{item.title}</h3>

                  <p className='text-sm text-base-content/60'>
                    {categoryOptions.find(
                      option => option.value === item.category
                    )?.label || item.category}
                  </p>

                  {location && (
                    <p className='flex min-w-0 items-center gap-2 text-sm text-base-content/60'>
                      <MapPin size={15} className='shrink-0' />
                      <span className='break-words'>{location}</span>
                    </p>
                  )}

                  <div className='card-actions mt-2 flex-wrap justify-end'>
                    <button
                      type='button'
                      className='btn btn-outline btn-sm'
                      onClick={() => onEdit(item)}>
                      <Pencil size={15} />
                      Editar
                    </button>

                    <button
                      type='button'
                      className='btn btn-error btn-outline btn-sm'
                      onClick={() => onDelete(item)}>
                      <Trash2 size={15} />
                      Excluir
                    </button>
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
