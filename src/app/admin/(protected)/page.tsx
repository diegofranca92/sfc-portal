'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Globe2,
  Image,
  LayoutDashboard,
  MapPin,
  MapPinned,
  RefreshCw,
  TrendingUp,
  Users
} from 'lucide-react'

interface DashboardItem {
  id: string
  title: string
  status?: string
  featured?: boolean
  occurrences?: {
    id?: string
    startsAt?: string
    location?: string
    status?: string
  }[]
}

interface DashboardEvent extends DashboardItem {
  occurrences?: {
    id?: string
    startsAt?: string
    location?: string
    address?: string
    status?: string
  }[]
}

interface DashboardData {
  attractions: DashboardItem[]
  groups: DashboardItem[]
  events: DashboardEvent[]
}

interface Module {
  title: string
  description: string
  href: string
  icon: typeof Image
  label: string
  action: string
}

const adminModules: Module[] = [
  {
    title: 'Banners',
    description: 'Gerencie os destaques visuais e chamadas das páginas.',
    href: '/admin/banners',
    icon: Image,
    label: 'Destaques',
    action: 'Gerenciar banners'
  },
  {
    title: 'Atrativos turísticos',
    description: 'Cadastre locais, experiências, pontos turísticos e galerias.',
    href: '/admin/attractions',
    icon: MapPin,
    label: 'Turismo',
    action: 'Gerenciar atrativos'
  },
  {
    title: 'Grupos culturais',
    description: 'Organize grupos, manifestações e agentes da cultura local.',
    href: '/admin/cultural-groups',
    icon: Users,
    label: 'Cultura',
    action: 'Gerenciar grupos'
  },
  {
    title: 'Eventos',
    description: 'Gerencie a agenda cultural, programações e ocorrências.',
    href: '/admin/events',
    icon: CalendarDays,
    label: 'Agenda',
    action: 'Gerenciar eventos'
  }
]

const EMPTY_DATA: DashboardData = {
  attractions: [],
  groups: [],
  events: []
}

function formatDate(value?: string) {
  if (!value) return 'Data não informada'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Data não informada'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

function isPublished(item: DashboardItem) {
  return item.status === 'published'
}

function isDraft(item: DashboardItem) {
  return item.status === 'draft'
}

function getNextOccurrences(events: DashboardEvent[]) {
  const now = Date.now()

  return events
    .flatMap(event =>
      (event.occurrences ?? []).map(occurrence => ({
        eventId: event.id,
        eventTitle: event.title,
        startsAt: occurrence.startsAt,
        location: occurrence.location,
        status: occurrence.status
      }))
    )
    .filter(item => {
      if (!item.startsAt || item.status === 'cancelled') return false

      const timestamp = new Date(item.startsAt).getTime()

      return !Number.isNaN(timestamp) && timestamp >= now
    })
    .sort(
      (a, b) =>
        new Date(a.startsAt!).getTime() - new Date(b.startsAt!).getTime()
    )
    .slice(0, 4)
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData>(EMPTY_DATA)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async (silent = false) => {
    if (silent) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const [attractionsResponse, groupsResponse, eventsResponse] =
        await Promise.all([
          fetch('/api/admin/attractions', { cache: 'no-store' }),
          fetch('/api/admin/cultural-groups', { cache: 'no-store' }),
          fetch('/api/admin/events', { cache: 'no-store' })
        ])

      const responses = [attractionsResponse, groupsResponse, eventsResponse]

      const failedResponse = responses.find(response => !response.ok)

      if (failedResponse) {
        throw new Error('Não foi possível carregar todos os dados do painel.')
      }

      const [attractionsData, groupsData, eventsData] = await Promise.all(
        responses.map(response => response.json())
      )

      setData({
        attractions: attractionsData.attractions ?? [],
        groups: groupsData.groups ?? [],
        events: eventsData.events ?? []
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar as informações do painel.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  const statistics = useMemo(() => {
    const allContent = [...data.attractions, ...data.groups, ...data.events]

    const published = allContent.filter(isPublished).length
    const drafts = allContent.filter(isDraft).length
    const featured = allContent.filter(item => item.featured).length

    return {
      attractions: data.attractions.length,
      groups: data.groups.length,
      events: data.events.length,
      total: allContent.length,
      published,
      drafts,
      featured
    }
  }, [data])

  const upcomingEvents = useMemo(
    () => getNextOccurrences(data.events),
    [data.events]
  )

  const contentCards = [
    {
      title: 'Atrativos turísticos',
      value: statistics.attractions,
      description: 'Locais e experiências cadastrados',
      icon: MapPinned,
      href: '/admin/attractions',
      color: 'text-primary',
      background: 'bg-primary/10'
    },
    {
      title: 'Grupos culturais',
      value: statistics.groups,
      description: 'Grupos e manifestações culturais',
      icon: Users,
      href: '/admin/cultural-groups',
      color: 'text-info',
      background: 'bg-info/10'
    },
    {
      title: 'Eventos',
      value: statistics.events,
      description: 'Eventos cadastrados na agenda',
      icon: CalendarDays,
      href: '/admin/events',
      color: 'text-warning',
      background: 'bg-warning/10'
    },
    {
      title: 'Conteúdos publicados',
      value: statistics.published,
      description: 'Disponíveis no portal público',
      icon: CheckCircle2,
      href: null,
      color: 'text-success',
      background: 'bg-success/10'
    }
  ]

  return (
    <main className='mx-auto w-full max-w-7xl space-y-8 pb-8'>
      {/* CABEÇALHO */}
      <header className='flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between'>
        <div className='min-w-0'>
          <p className='mb-2 text-sm text-base-content/60'>
            Administração do portal
          </p>

          <h1 className='flex items-center gap-3 text-3xl font-bold'>
            <LayoutDashboard size={28} className='shrink-0 text-primary' />
            Visão geral
          </h1>

          <p className='mt-2 text-base-content/60'>
            Acompanhe e gerencie os conteúdos de São Francisco do Conde.
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <button
            type='button'
            className='btn btn-outline btn-sm'
            onClick={() => void loadDashboard(true)}
            disabled={loading || refreshing}>
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            Atualizar
          </button>

          <Link
            href='/'
            target='_blank'
            rel='noopener noreferrer'
            className='btn btn-primary btn-sm'>
            <Globe2 size={17} />
            Visualizar portal
            <ExternalLink size={14} />
          </Link>
        </div>
      </header>

      {/* ERRO */}
      {error && (
        <div className='alert alert-error'>
          <AlertCircle size={20} />
          <span>{error}</span>

          <button
            type='button'
            className='btn btn-sm btn-ghost'
            onClick={() => void loadDashboard()}>
            Tentar novamente
          </button>
        </div>
      )}

      {/* INDICADORES */}
      <section className='space-y-4'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-xl font-bold'>Resumo do portal</h2>
            <p className='mt-1 text-sm text-base-content/60'>
              Indicadores atualizados a partir dos cadastros administrativos.
            </p>
          </div>

          <span className='text-xs text-base-content/50'>
            {loading ? 'Carregando dados...' : 'Dados atuais'}
          </span>
        </div>

        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {contentCards.map(card => {
            const Icon = card.icon

            const content = (
              <div className='flex h-full min-w-0 items-start justify-between gap-3'>
                <div className='min-w-0'>
                  <p className='text-sm font-medium text-base-content/60'>
                    {card.title}
                  </p>

                  <p className='mt-3 text-3xl font-bold tabular-nums'>
                    {loading ? (
                      <span className='loading loading-dots loading-md' />
                    ) : (
                      card.value
                    )}
                  </p>

                  <p className='mt-1 text-xs text-base-content/50'>
                    {card.description}
                  </p>
                </div>

                <div
                  className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${card.background} ${card.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            )

            return card.href ? (
              <Link
                key={card.title}
                href={card.href}
                className='rounded-2xl border border-base-300 bg-base-100 p-5 transition hover:border-primary/50 hover:shadow-md'>
                {content}
              </Link>
            ) : (
              <div
                key={card.title}
                className='rounded-2xl border border-base-300 bg-base-100 p-5'>
                {content}
              </div>
            )
          })}
        </div>
      </section>

      {/* VISÃO GERAL E AGENDA */}
      <section className='grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-3'>
        {/* VISÃO GERAL DO CONTEÚDO */}
        <div className='rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6 lg:col-span-2'>
          <div className='flex items-center justify-between gap-3'>
            <div>
              <h2 className='text-lg font-bold'>Situação do conteúdo</h2>
              <p className='mt-1 text-sm text-base-content/60'>
                Visão geral dos cadastros do portal.
              </p>
            </div>

            <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
              <TrendingUp size={20} />
            </div>
          </div>

          <div className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3'>
            <div className='rounded-xl bg-base-200/60 p-4'>
              <p className='text-sm text-base-content/60'>Total cadastrado</p>
              <p className='mt-2 text-2xl font-bold tabular-nums'>
                {loading ? '—' : statistics.total}
              </p>
              <p className='mt-1 text-xs text-base-content/50'>
                Turismo, cultura e eventos
              </p>
            </div>

            <div className='rounded-xl bg-success/10 p-4'>
              <p className='text-sm text-base-content/60'>Publicados</p>
              <p className='mt-2 text-2xl font-bold tabular-nums text-success'>
                {loading ? '—' : statistics.published}
              </p>
              <p className='mt-1 text-xs text-base-content/50'>
                Visíveis no portal
              </p>
            </div>

            <div className='rounded-xl bg-warning/10 p-4'>
              <p className='text-sm text-base-content/60'>Em rascunho</p>
              <p className='mt-2 text-2xl font-bold tabular-nums text-warning'>
                {loading ? '—' : statistics.drafts}
              </p>
              <p className='mt-1 text-xs text-base-content/50'>
                Aguardando publicação
              </p>
            </div>
          </div>

          <div className='mt-6 space-y-4'>
            <div className='flex items-center justify-between gap-3'>
              <span className='text-sm font-medium'>
                Distribuição dos conteúdos
              </span>

              <span className='text-xs text-base-content/50'>
                {loading ? '—' : `${statistics.total} registros`}
              </span>
            </div>

            <div className='flex h-3 w-full overflow-hidden rounded-full bg-base-200'>
              {!loading && statistics.total > 0 && (
                <>
                  <div
                    className='bg-success transition-all'
                    style={{
                      width: `${(statistics.published / statistics.total) * 100}%`
                    }}
                  />

                  <div
                    className='bg-warning transition-all'
                    style={{
                      width: `${(statistics.drafts / statistics.total) * 100}%`
                    }}
                  />

                  <div
                    className='bg-base-content/20 transition-all'
                    style={{
                      width: `${
                        ((statistics.total -
                          statistics.published -
                          statistics.drafts) /
                          statistics.total) *
                        100
                      }%`
                    }}
                  />
                </>
              )}
            </div>

            <div className='flex flex-wrap gap-x-5 gap-y-2 text-xs text-base-content/60'>
              <span className='flex items-center gap-2'>
                <span className='size-2 rounded-full bg-success' />
                Publicados
              </span>

              <span className='flex items-center gap-2'>
                <span className='size-2 rounded-full bg-warning' />
                Rascunhos
              </span>

              <span className='flex items-center gap-2'>
                <span className='size-2 rounded-full bg-base-content/20' />
                Outros status
              </span>
            </div>
          </div>

          <div className='mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-5'>
            <div>
              <p className='text-sm font-semibold'>Conteúdos em destaque</p>
              <p className='text-xs text-base-content/50'>
                Registros marcados para ganhar maior visibilidade.
              </p>
            </div>

            <span className='badge badge-primary badge-lg'>
              {loading ? '—' : statistics.featured} em destaque
            </span>
          </div>
        </div>

        {/* PRÓXIMOS EVENTOS */}
        <div className='min-w-0 rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6'>
          <div className='flex items-start justify-between gap-3'>
            <div>
              <h2 className='text-lg font-bold'>Próximos eventos</h2>
              <p className='mt-1 text-sm text-base-content/60'>
                Agenda cadastrada no portal.
              </p>
            </div>

            <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-warning/10 text-warning'>
              <CalendarDays size={20} />
            </div>
          </div>

          {loading ? (
            <div className='flex justify-center py-12'>
              <span className='loading loading-spinner loading-md text-primary' />
            </div>
          ) : upcomingEvents.length > 0 ? (
            <div className='mt-5 space-y-4'>
              {upcomingEvents.map((event, index) => (
                <div
                  key={`${event.eventId}-${event.startsAt}-${index}`}
                  className='flex min-w-0 gap-3'>
                  <div className='flex size-10 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/10 text-primary'>
                    <span className='text-xs font-bold'>
                      {new Date(event.startsAt!).getDate()}
                    </span>

                    <span className='text-[9px] uppercase'>
                      {new Intl.DateTimeFormat('pt-BR', {
                        month: 'short'
                      }).format(new Date(event.startsAt!))}
                    </span>
                  </div>

                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-semibold'>
                      {event.eventTitle}
                    </p>

                    <p className='mt-1 flex items-center gap-1 text-xs text-base-content/60'>
                      <Clock3 size={12} />
                      {formatDate(event.startsAt)}
                    </p>

                    {event.location && (
                      <p className='mt-1 flex items-center gap-1 truncate text-xs text-base-content/50'>
                        <MapPin size={12} />
                        {event.location}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className='py-10 text-center'>
              <CalendarDays
                size={30}
                className='mx-auto text-base-content/30'
              />

              <p className='mt-3 text-sm font-medium'>Nenhum evento próximo</p>

              <p className='mt-1 text-xs text-base-content/50'>
                Os próximos eventos aparecerão aqui.
              </p>
            </div>
          )}

          <Link
            href='/admin/events'
            className='btn btn-outline btn-primary btn-sm mt-5 w-full'>
            Ver agenda completa
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* AÇÕES RÁPIDAS */}
      <section className='space-y-4'>
        <div>
          <h2 className='text-xl font-bold'>Acesso rápido</h2>
          <p className='mt-1 text-sm text-base-content/60'>
            Acesse diretamente os módulos de gerenciamento.
          </p>
        </div>

        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {adminModules.map(item => {
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                className='group flex min-w-0 items-center gap-4 rounded-2xl border border-base-300 bg-base-100 p-4 transition-all hover:border-primary/50 hover:shadow-md'>
                <div className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-content'>
                  <Icon size={21} />
                </div>

                <div className='min-w-0 flex-1'>
                  <p className='truncate font-semibold'>{item.title}</p>
                  <p className='mt-1 text-xs text-base-content/50'>
                    {item.action}
                  </p>
                </div>

                <ArrowRight
                  size={17}
                  className='shrink-0 text-base-content/40 transition-transform group-hover:translate-x-1 group-hover:text-primary'
                />
              </Link>
            )
          })}
        </div>
      </section>

      {/* ATALHO DE PUBLICAÇÃO */}
      <section className='overflow-hidden rounded-2xl border border-base-300 bg-base-100'>
        <div className='flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8'>
          <div className='flex min-w-0 items-start gap-4'>
            <div className='hidden size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex'>
              <Globe2 size={24} />
            </div>

            <div className='min-w-0'>
              <p className='text-sm font-medium text-primary'>
                A Joia do Recôncavo
              </p>

              <h2 className='mt-1 text-xl font-bold'>
                Seu conteúdo, conectado à cidade.
              </h2>

              <p className='mt-2 max-w-2xl text-sm leading-relaxed text-base-content/60'>
                Mantenha as informações turísticas, culturais e os eventos
                atualizados. Cada conteúdo publicado ajuda a apresentar São
                Francisco do Conde a moradores e visitantes.
              </p>
            </div>
          </div>

          <Link
            href='/'
            target='_blank'
            rel='noopener noreferrer'
            className='btn btn-primary shrink-0'>
            Acessar portal
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  )
}
