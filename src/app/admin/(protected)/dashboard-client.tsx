'use client'

import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Image,
  LayoutDashboard,
  MapPin,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
  type LucideIcon
} from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'

type ProfileType =
  | 'owner'
  | 'administrator'
  | 'editor'
  | 'author'
  | 'reviewer'
  | 'custom'

interface DashboardPermissions {
  banners: boolean
  attractions: boolean
  groups: boolean
  events: boolean
  articles: boolean
  users: boolean
  canViewAttractions: boolean
  canViewGroups: boolean
  canViewEvents: boolean
  historicalReviews: boolean
  generalReviews: boolean
}

interface DashboardItem {
  id?: string
  title?: string
  name?: string
  status?: string
  published?: boolean
  featured?: boolean
  isFeatured?: boolean
  date?: string
  eventDate?: string
  startsAt?: string
  publishedAt?: string
  [key: string]: unknown
}

interface DashboardClientProps {
  profileType: ProfileType
  isOwner: boolean
  adminName: string
  permissions: DashboardPermissions
}

interface ModuleData {
  attractions: DashboardItem[]
  groups: DashboardItem[]
  events: DashboardItem[]
}

interface ModuleDefinition {
  id: keyof Pick<
    DashboardPermissions,
    'banners' | 'attractions' | 'groups' | 'events' | 'articles' | 'users'
  >
  title: string
  description: string
  href: string
  icon: LucideIcon
}

const EMPTY_DATA: ModuleData = {
  attractions: [],
  groups: [],
  events: []
}

const MODULES: ModuleDefinition[] = [
  {
    id: 'banners',
    title: 'Banners',
    description: 'Gerencie os destaques visuais do portal.',
    href: '/admin/banners',
    icon: Image
  },
  {
    id: 'attractions',
    title: 'Atrativos turísticos',
    description: 'Gerencie os locais e experiências turísticas.',
    href: '/admin/attractions',
    icon: MapPin
  },
  {
    id: 'groups',
    title: 'Grupos culturais',
    description: 'Gerencie grupos, manifestações e iniciativas culturais.',
    href: '/admin/cultural-groups',
    icon: Users
  },
  {
    id: 'events',
    title: 'Eventos',
    description: 'Organize a agenda cultural e turística.',
    href: '/admin/events',
    icon: CalendarDays
  },
  {
    id: 'articles',
    title: 'Artigos do blog',
    description: 'Produza e acompanhe os conteúdos editoriais.',
    href: '/admin/articles',
    icon: FileText
  },
  {
    id: 'users',
    title: 'Usuários e permissões',
    description: 'Gerencie os acessos da equipe administrativa.',
    href: '/admin/users',
    icon: ShieldCheck
  }
]

const PROFILE_INFO: Record<
  ProfileType,
  { title: string; description: string }
> = {
  owner: {
    title: 'Central de gerenciamento',
    description:
      'Acompanhe o funcionamento do portal, os conteúdos cadastrados e as principais informações de gestão.'
  },
  administrator: {
    title: 'Visão geral administrativa',
    description:
      'Acompanhe os módulos, os indicadores e as informações importantes para administrar o portal.'
  },
  editor: {
    title: 'Central de edição',
    description:
      'Acompanhe os conteúdos que você pode visualizar e acesse os módulos liberados para seu trabalho.'
  },
  author: {
    title: 'Central de produção de conteúdo',
    description:
      'Organize sua produção editorial e acesse os recursos disponíveis para criar e acompanhar conteúdos.'
  },
  reviewer: {
    title: 'Central de revisão',
    description:
      'Acompanhe suas áreas de avaliação e acesse os recursos de revisão liberados para seu perfil.'
  },
  custom: {
    title: 'Minha área de trabalho',
    description:
      'Confira os recursos disponíveis e acesse os módulos liberados para sua conta.'
  }
}

const PROFILE_LABELS: Record<ProfileType, string> = {
  owner: 'Proprietário',
  administrator: 'Administrador',
  editor: 'Editor',
  author: 'Autor',
  reviewer: 'Revisor',
  custom: 'Perfil personalizado'
}

function getRecords(payload: unknown): DashboardItem[] {
  if (Array.isArray(payload)) {
    return payload as DashboardItem[]
  }

  if (!payload || typeof payload !== 'object') {
    return []
  }

  const data = payload as Record<string, unknown>

  for (const key of [
    'items',
    'data',
    'records',
    'attractions',
    'groups',
    'events'
  ]) {
    if (Array.isArray(data[key])) {
      return data[key] as DashboardItem[]
    }
  }

  return []
}

function isPublished(item: DashboardItem) {
  return item.published === true || item.status === 'published'
}

function isFeatured(item: DashboardItem) {
  return item.featured === true || item.isFeatured === true
}

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Data não definida'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'America/Bahia'
  }).format(date)
}

function getEventDate(event: DashboardItem) {
  const value = event.eventDate || event.startsAt || event.date

  if (typeof value !== 'string') {
    return null
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? null : date
}

function getNextOccurrences(events: DashboardItem[], now: number) {
  return events
    .map(event => ({
      event,
      date: getEventDate(event)
    }))
    .filter(
      (item): item is { event: DashboardItem; date: Date } =>
        item.date !== null && item.date.getTime() >= now
    )
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 4)
}

function MetricCard({
  title,
  value,
  description,
  icon: Icon
}: {
  title: string
  value: number
  description: string
  icon: LucideIcon
}) {
  return (
    <div className='card border border-base-300 bg-base-100 shadow-sm'>
      <div className='card-body gap-3 p-5'>
        <div className='flex items-center justify-between gap-3'>
          <span className='text-sm font-medium text-base-content/65'>
            {title}
          </span>

          <span className='rounded-xl bg-primary/10 p-2 text-primary'>
            <Icon size={19} />
          </span>
        </div>

        <div>
          <p className='text-3xl font-semibold tracking-tight'>{value}</p>
          <p className='mt-1 text-xs text-base-content/55'>{description}</p>
        </div>
      </div>
    </div>
  )
}

export function AdminDashboardClient({
  profileType,
  isOwner,
  adminName,
  permissions
}: DashboardClientProps) {
  const [data, setData] = useState<ModuleData>(EMPTY_DATA)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState<number | null>(null)

  const loadData = useCallback(
    async (manual = false) => {
      if (manual) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError(null)

      try {
        const requests = await Promise.all([
          permissions.canViewAttractions
            ? fetch('/api/admin/attractions', { cache: 'no-store' })
            : Promise.resolve(null),

          permissions.canViewGroups
            ? fetch('/api/admin/cultural-groups', { cache: 'no-store' })
            : Promise.resolve(null),

          permissions.canViewEvents
            ? fetch('/api/admin/events', { cache: 'no-store' })
            : Promise.resolve(null)
        ])

        const failed = requests.some(
          response => response !== null && !response.ok
        )

        if (failed) {
          setError(
            'Algumas informações não puderam ser carregadas. Verifique seu acesso ou tente atualizar.'
          )
        }

        const payloads = await Promise.all(
          requests.map(async response => {
            if (!response || !response.ok) {
              return null
            }

            return response.json()
          })
        )

        setData({
          attractions: getRecords(payloads[0]),
          groups: getRecords(payloads[1]),
          events: getRecords(payloads[2])
        })
      } catch {
        setError('Não foi possível carregar os dados do painel.')
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [
      permissions.canViewAttractions,
      permissions.canViewGroups,
      permissions.canViewEvents
    ]
  )

  useEffect(() => {
    setNow(Date.now())
    void loadData()
  }, [loadData])

  const visibleModules = useMemo(
    () => MODULES.filter(module => permissions[module.id]),
    [permissions]
  )

  const canViewAnyContent =
    permissions.canViewAttractions ||
    permissions.canViewGroups ||
    permissions.canViewEvents

  const statistics = useMemo(() => {
    const allItems = [
      ...(permissions.canViewAttractions ? data.attractions : []),
      ...(permissions.canViewGroups ? data.groups : []),
      ...(permissions.canViewEvents ? data.events : [])
    ]

    return {
      total: allItems.length,
      published: allItems.filter(isPublished).length,
      drafts: allItems.filter(item => !isPublished(item)).length,
      featured: allItems.filter(isFeatured).length
    }
  }, [
    data,
    permissions.canViewAttractions,
    permissions.canViewGroups,
    permissions.canViewEvents
  ])

  const upcomingEvents = useMemo(() => {
    if (!permissions.canViewEvents || now === null) {
      return []
    }

    return getNextOccurrences(data.events, now)
  }, [data.events, now, permissions.canViewEvents])

  const profileInfo = PROFILE_INFO[profileType]
  const isManagementProfile = isOwner || profileType === 'administrator'

  const firstName = adminName.trim().split(/\s+/)[0] || 'Usuário'

  const visibleReviewAreas = [
    permissions.historicalReviews ? 'Revisão histórica' : null,
    permissions.generalReviews ? 'Revisão geral' : null
  ].filter((item): item is string => item !== null)

  return (
    <div className='space-y-7'>
      <section className='overflow-hidden rounded-2xl border border-base-300 bg-base-100'>
        <div className='relative p-6 sm:p-8'>
          <div className='pointer-events-none absolute -right-12 -top-20 size-64 rounded-full bg-primary/5' />
          <div className='pointer-events-none absolute -bottom-28 right-32 size-56 rounded-full bg-secondary/5' />

          <div className='relative'>
            <div className='mb-4 flex items-center gap-2 text-sm font-medium text-primary'>
              <LayoutDashboard size={17} />
              <span>Painel administrativo</span>
              <span aria-hidden='true'>/</span>
              <span>{PROFILE_LABELS[profileType]}</span>
            </div>

            <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-start'>
              <div>
                <h1 className='text-2xl font-bold tracking-tight text-base-content sm:text-3xl'>
                  {profileInfo.title}
                </h1>

                <p className='mt-2 max-w-2xl text-sm leading-6 text-base-content/65 sm:text-base'>
                  Olá, {firstName}. {profileInfo.description}
                </p>
              </div>

              <button
                type='button'
                className='btn btn-outline btn-sm shrink-0 gap-2 self-start'
                onClick={() => void loadData(true)}
                disabled={loading || refreshing}>
                <RefreshCw
                  size={15}
                  className={refreshing ? 'animate-spin' : ''}
                />
                Atualizar dados
              </button>
            </div>

            <div className='mt-5 flex flex-wrap gap-2'>
              <span className='rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary'>
                {PROFILE_LABELS[profileType]}
              </span>

              {isOwner && (
                <span className='rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-700'>
                  Proprietário do sistema
                </span>
              )}

              <span className='rounded-full bg-base-200 px-3 py-1.5 text-xs font-medium text-base-content/65'>
                {visibleModules.length}{' '}
                {visibleModules.length === 1
                  ? 'módulo disponível'
                  : 'módulos disponíveis'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className='alert alert-warning text-sm'>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {canViewAnyContent && (
        <section className='space-y-4'>
          <div>
            <h2 className='text-lg font-semibold'>
              {isManagementProfile
                ? 'Indicadores gerais'
                : 'Resumo dos conteúdos'}
            </h2>
            <p className='text-sm text-base-content/60'>
              {isManagementProfile
                ? 'Panorama dos conteúdos cadastrados nos módulos que você administra.'
                : 'Indicadores dos módulos que sua conta tem permissão para visualizar.'}
            </p>
          </div>

          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
            <MetricCard
              title='Conteúdos cadastrados'
              value={loading ? 0 : statistics.total}
              description='Total nos módulos disponíveis'
              icon={LayoutDashboard}
            />

            <MetricCard
              title='Publicados'
              value={loading ? 0 : statistics.published}
              description='Conteúdos publicados'
              icon={CheckCircle2}
            />

            <MetricCard
              title='Não publicados'
              value={loading ? 0 : statistics.drafts}
              description='Rascunhos e outros status'
              icon={FileText}
            />

            <MetricCard
              title='Em destaque'
              value={loading ? 0 : statistics.featured}
              description='Conteúdos marcados como destaque'
              icon={TrendingUp}
            />
          </div>
        </section>
      )}

      {canViewAnyContent && (
        <section className='space-y-4'>
          <div>
            <h2 className='text-lg font-semibold'>Detalhamento por módulo</h2>
            <p className='text-sm text-base-content/60'>
              Quantidade de registros e publicações em cada área disponível.
            </p>
          </div>

          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
            {permissions.canViewAttractions && (
              <MetricCard
                title='Atrativos turísticos'
                value={loading ? 0 : data.attractions.length}
                description={
                  loading
                    ? 'Carregando registros...'
                    : `${data.attractions.filter(isPublished).length} publicados`
                }
                icon={MapPin}
              />
            )}

            {permissions.canViewGroups && (
              <MetricCard
                title='Grupos culturais'
                value={loading ? 0 : data.groups.length}
                description={
                  loading
                    ? 'Carregando registros...'
                    : `${data.groups.filter(isPublished).length} publicados`
                }
                icon={Users}
              />
            )}

            {permissions.canViewEvents && (
              <MetricCard
                title='Eventos cadastrados'
                value={loading ? 0 : data.events.length}
                description={
                  loading
                    ? 'Carregando registros...'
                    : `${data.events.filter(isPublished).length} publicados`
                }
                icon={CalendarDays}
              />
            )}
          </div>
        </section>
      )}

      {permissions.events && permissions.canViewEvents && (
        <section className='card border border-base-300 bg-base-100 shadow-sm'>
          <div className='card-body p-5'>
            <div className='mb-2 flex items-center justify-between gap-3'>
              <div>
                <h2 className='text-lg font-semibold'>Próximos eventos</h2>
                <p className='text-sm text-base-content/60'>
                  Agenda dos eventos cadastrados.
                </p>
              </div>

              <Link href='/admin/events' className='btn btn-ghost btn-sm gap-2'>
                Ver eventos
                <ArrowRight size={15} />
              </Link>
            </div>

            {loading || now === null ? (
              <div className='flex items-center gap-2 py-5 text-sm text-base-content/55'>
                <span className='loading loading-spinner loading-sm' />
                Carregando agenda...
              </div>
            ) : upcomingEvents.length > 0 ? (
              <div className='divide-y divide-base-300'>
                {upcomingEvents.map(({ event, date }, index) => (
                  <div
                    key={event.id || `${event.title || event.name}-${index}`}
                    className='flex items-center justify-between gap-4 py-3'>
                    <div className='min-w-0'>
                      <p className='truncate text-sm font-medium'>
                        {event.title || event.name || 'Evento sem título'}
                      </p>
                      <p className='mt-1 flex items-center gap-1.5 text-xs text-base-content/55'>
                        <Clock3 size={13} />
                        {formatDate(date.toISOString())}
                      </p>
                    </div>

                    <span className='badge badge-outline shrink-0'>
                      Agendado
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className='py-5 text-sm text-base-content/55'>
                Não há próximos eventos cadastrados.
              </p>
            )}
          </div>
        </section>
      )}

      {profileType === 'reviewer' && (
        <section className='rounded-2xl border border-base-300 bg-base-100 p-5'>
          <div className='flex items-start gap-3'>
            <span className='rounded-xl bg-primary/10 p-3 text-primary'>
              <ShieldCheck size={21} />
            </span>

            <div>
              <h2 className='font-semibold'>Suas áreas de avaliação</h2>

              {visibleReviewAreas.length > 0 ? (
                <>
                  <p className='mt-1 text-sm text-base-content/65'>
                    Estas são as categorias de revisão liberadas para sua conta:
                  </p>
                  <div className='mt-3 flex flex-wrap gap-2'>
                    {visibleReviewAreas.map(area => (
                      <span key={area} className='badge badge-outline'>
                        {area}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <p className='mt-1 text-sm text-base-content/65'>
                  Não há categorias de revisão liberadas para sua conta no
                  momento.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {profileType === 'author' && (
        <section className='rounded-2xl border border-base-300 bg-base-100 p-5'>
          <div className='flex items-start gap-3'>
            <span className='rounded-xl bg-primary/10 p-3 text-primary'>
              <FileText size={21} />
            </span>

            <div>
              <h2 className='font-semibold'>Sua produção editorial</h2>
              <p className='mt-1 text-sm text-base-content/65'>
                Utilize o módulo de artigos para criar, editar e acompanhar seus
                conteúdos conforme as permissões da sua conta.
              </p>
            </div>
          </div>
        </section>
      )}

      {profileType === 'editor' && (
        <section className='rounded-2xl border border-base-300 bg-base-100 p-5'>
          <div className='flex items-start gap-3'>
            <span className='rounded-xl bg-primary/10 p-3 text-primary'>
              <FileText size={21} />
            </span>

            <div>
              <h2 className='font-semibold'>Área de edição</h2>
              <p className='mt-1 text-sm text-base-content/65'>
                Os indicadores e atalhos abaixo consideram somente os módulos
                liberados para sua conta.
              </p>
            </div>
          </div>
        </section>
      )}

      <section className='space-y-4'>
        <div>
          <h2 className='text-lg font-semibold'>
            {isManagementProfile ? 'Gerenciar módulos' : 'Seus módulos'}
          </h2>
          <p className='text-sm text-base-content/60'>
            Acesse diretamente as áreas liberadas para seu perfil.
          </p>
        </div>

        {visibleModules.length > 0 ? (
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
            {visibleModules.map(module => {
              const Icon = module.icon

              return (
                <Link
                  key={module.id}
                  href={module.href}
                  className='group card border border-base-300 bg-base-100 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md'>
                  <div className='card-body flex-row items-center gap-4 p-5'>
                    <span className='rounded-xl bg-primary/10 p-3 text-primary'>
                      <Icon size={22} />
                    </span>

                    <div className='min-w-0 flex-1'>
                      <h3 className='font-semibold'>{module.title}</h3>
                      <p className='mt-1 text-xs leading-relaxed text-base-content/60'>
                        {module.description}
                      </p>
                    </div>

                    <ArrowRight
                      size={17}
                      className='shrink-0 text-base-content/35 transition group-hover:translate-x-1 group-hover:text-primary'
                    />
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className='rounded-2xl border border-base-300 bg-base-100 p-6'>
            <div className='flex items-start gap-4'>
              <div className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-base-200 text-base-content/60'>
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3 className='font-semibold text-base-content'>
                  Sua área de trabalho está ativa
                </h3>
                <p className='mt-1 text-sm leading-6 text-base-content/60'>
                  Sua conta está autenticada. Quando forem atribuídas permissões
                  de módulos, os respectivos acessos aparecerão automaticamente
                  nesta página.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className='rounded-2xl bg-primary p-6 text-primary-content sm:p-7'>
        <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
          <div>
            <p className='text-sm font-medium text-primary-content/70'>
              SFC — A Joia do Recôncavo
            </p>
            <h2 className='mt-1 text-xl font-semibold'>
              O portal de cultura e turismo de São Francisco do Conde.
            </h2>
            <p className='mt-2 max-w-2xl text-sm text-primary-content/75'>
              Continue contribuindo para manter as informações da cidade
              organizadas e atualizadas.
            </p>
          </div>

          <Link
            href='/'
            target='_blank'
            className='btn border-0 bg-white/15 text-white hover:bg-white/25'>
            Visualizar portal
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  )
}
