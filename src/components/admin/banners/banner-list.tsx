'use client'

import {
  CalendarDays,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Pencil,
  Trash2
} from 'lucide-react'
import { useState } from 'react'

import type { Banner, BannerPlacement } from '@/types/banner'

interface BannerListProps {
  banners: Banner[]
  loading: boolean
  onEdit: (banner: Banner) => void
  onDelete: (banner: Banner) => void
  onRefresh: () => void
}

const PLACEMENTS: {
  value: BannerPlacement
  label: string
  shortLabel: string
}[] = [
  {
    value: 'home',
    label: 'Página inicial',
    shortLabel: 'Início'
  },
  {
    value: 'tourism',
    label: 'Turismo',
    shortLabel: 'Turismo'
  },
  {
    value: 'culture',
    label: 'Cultura',
    shortLabel: 'Cultura'
  },
  {
    value: 'events',
    label: 'Eventos',
    shortLabel: 'Eventos'
  }
]

const ALIGNMENT_LABELS = {
  left: 'Esquerda',
  center: 'Centralizado',
  right: 'Direita'
} as const

export function BannerList({
  banners,
  loading,
  onEdit,
  onDelete,
  onRefresh
}: BannerListProps) {
  const [activePlacement, setActivePlacement] =
    useState<BannerPlacement>('home')

  const selectedPlacement = PLACEMENTS.find(
    placement => placement.value === activePlacement
  )

  const filteredBanners = banners
    .filter(banner => (banner.placement ?? 'home') === activePlacement)
    .sort((a, b) => a.order - b.order)

  const activeCount = banners.filter(banner => banner.enabled).length

  const inactiveCount = banners.length - activeCount

  return (
    <section className='min-w-0 space-y-5'>
      {/* CABEÇALHO */}
      <div className='flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div className='min-w-0'>
          <h2 className='text-xl font-bold'>Banners cadastrados</h2>
          <p className='mt-1 text-sm text-base-content/60'>
            Selecione uma página para visualizar e gerenciar seus banners.
          </p>
        </div>

        <button
          type='button'
          className='btn btn-ghost btn-sm shrink-0'
          onClick={onRefresh}
          disabled={loading}>
          Atualizar listagem
        </button>
      </div>

      {/* RESUMO */}
      <div className='flex flex-wrap gap-2'>
        <span className='badge badge-outline badge-lg'>
          {banners.length} {banners.length === 1 ? 'banner' : 'banners'}
        </span>

        <span className='badge badge-success badge-outline badge-lg'>
          {activeCount} ativos
        </span>

        <span className='badge badge-ghost badge-lg'>
          {inactiveCount} inativos
        </span>
      </div>

      {/* ABAS E CONTEÚDO */}
      <div className='flex min-w-0 flex-col overflow-hidden rounded-xl border border-base-300 bg-base-100 md:flex-row'>
        {/* NAVEGAÇÃO LATERAL */}
        <aside className='w-full shrink-0 border-b border-base-300 bg-base-200/40 p-3 md:w-56 md:border-b-0 md:border-r'>
          <p className='mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-base-content/50'>
            Páginas do portal
          </p>

          <nav
            className='flex gap-2 overflow-x-auto md:flex-col md:overflow-visible'
            aria-label='Filtrar banners por página'>
            {PLACEMENTS.map(placement => {
              const count = banners.filter(
                banner => (banner.placement ?? 'home') === placement.value
              ).length

              const selected = activePlacement === placement.value

              return (
                <button
                  key={placement.value}
                  type='button'
                  onClick={() => setActivePlacement(placement.value)}
                  aria-pressed={selected}
                  className={`flex min-w-0 shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-3 text-left transition md:w-full ${
                    selected
                      ? 'bg-primary text-primary-content shadow-sm'
                      : 'text-base-content/70 hover:bg-base-300/70 hover:text-base-content'
                  }`}>
                  <span className='flex min-w-0 items-center gap-2'>
                    <span
                      className={`size-2 shrink-0 rounded-full ${
                        selected ? 'bg-primary-content' : 'bg-base-content/30'
                      }`}
                    />

                    <span className='text-sm font-medium md:hidden'>
                      {placement.shortLabel}
                    </span>

                    <span className='hidden text-sm font-medium md:inline'>
                      {placement.label}
                    </span>
                  </span>

                  <span
                    className={`badge badge-sm shrink-0 ${
                      selected
                        ? 'border-primary-content/30 bg-primary-content/15 text-primary-content'
                        : 'badge-ghost'
                    }`}>
                    {count}
                  </span>
                </button>
              )
            })}
          </nav>
        </aside>

        {/* PAINEL DA ABA SELECIONADA */}
        <div className='min-w-0 flex-1 p-4 sm:p-5'>
          <div className='mb-5 flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
            <div className='min-w-0'>
              <h3 className='text-lg font-bold'>{selectedPlacement?.label}</h3>

              <p className='mt-1 text-sm text-base-content/60'>
                {filteredBanners.length === 0
                  ? 'Nenhum banner cadastrado nesta página.'
                  : `${filteredBanners.length} ${
                      filteredBanners.length === 1
                        ? 'banner encontrado'
                        : 'banners encontrados'
                    } nesta página.`}
              </p>
            </div>

            <span className='badge badge-outline shrink-0'>
              {filteredBanners.filter(banner => banner.enabled).length} ativos
            </span>
          </div>

          {loading ? (
            <div className='flex justify-center py-16'>
              <span className='loading loading-spinner loading-lg text-primary' />
            </div>
          ) : filteredBanners.length === 0 ? (
            <div className='flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-base-300 px-5 py-10 text-center'>
              <div className='mb-3 flex size-14 items-center justify-center rounded-full bg-base-200 text-base-content/40'>
                <ImagePlus size={26} />
              </div>

              <h4 className='font-semibold'>Nenhum banner nesta página</h4>

              <p className='mt-1 max-w-sm text-sm text-base-content/60'>
                Os banners cadastrados para{' '}
                {selectedPlacement?.label.toLowerCase()} aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className='space-y-3'>
              {filteredBanners.map(banner => (
                <article
                  key={banner.id}
                  className='overflow-hidden rounded-xl border border-base-300 transition hover:border-base-content/20'>
                  <div className='flex min-w-0 flex-col sm:flex-row'>
                    {/* IMAGEM */}
                    <div className='relative aspect-video w-full shrink-0 bg-base-200 sm:aspect-auto sm:w-48'>
                      <img
                        src={banner.image.url}
                        alt={banner.image.alt || banner.title}
                        className='size-full object-cover sm:absolute sm:inset-0'
                      />

                      <span className='absolute bottom-2 left-2 rounded-md bg-black/70 px-2 py-1 text-xs text-white'>
                        Ordem {banner.order}
                      </span>
                    </div>

                    {/* INFORMAÇÕES */}
                    <div className='flex min-w-0 flex-1 flex-col p-4'>
                      <div className='mb-2 flex flex-wrap items-center gap-2'>
                        <span
                          className={`badge badge-sm ${
                            banner.enabled ? 'badge-success' : 'badge-ghost'
                          }`}>
                          {banner.enabled ? (
                            <>
                              <Eye size={12} />
                              Ativo
                            </>
                          ) : (
                            <>
                              <EyeOff size={12} />
                              Inativo
                            </>
                          )}
                        </span>

                        <span className='badge badge-outline badge-sm'>
                          Texto: {ALIGNMENT_LABELS[banner.alignment ?? 'left']}
                        </span>
                      </div>

                      <h4 className='break-words font-bold'>{banner.title}</h4>

                      {banner.subtitle && (
                        <p className='mt-1 text-sm text-base-content/60'>
                          {banner.subtitle}
                        </p>
                      )}

                      {banner.description && (
                        <p className='mt-2 line-clamp-2 text-sm text-base-content/70'>
                          {banner.description}
                        </p>
                      )}

                      {banner.cta && (
                        <p className='mt-2 flex min-w-0 items-center gap-1 break-all text-xs text-base-content/50'>
                          <ExternalLink size={12} className='shrink-0' />
                          {banner.cta.label}: {banner.cta.href}
                        </p>
                      )}

                      {(banner.startsAt || banner.endsAt) && (
                        <p className='mt-2 flex flex-wrap items-center gap-1 text-xs text-base-content/50'>
                          <CalendarDays size={12} />

                          {banner.startsAt
                            ? new Date(banner.startsAt).toLocaleString('pt-BR')
                            : 'Sem início definido'}

                          {' — '}

                          {banner.endsAt
                            ? new Date(banner.endsAt).toLocaleString('pt-BR')
                            : 'Sem término definido'}
                        </p>
                      )}

                      {/* AÇÕES */}
                      <div className='mt-4 flex flex-wrap gap-2'>
                        <button
                          type='button'
                          className='btn btn-outline btn-primary btn-sm'
                          onClick={() => onEdit(banner)}>
                          <Pencil size={14} />
                          Editar
                        </button>

                        <button
                          type='button'
                          className='btn btn-outline btn-error btn-sm'
                          onClick={() => onDelete(banner)}>
                          <Trash2 size={14} />
                          Excluir
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
