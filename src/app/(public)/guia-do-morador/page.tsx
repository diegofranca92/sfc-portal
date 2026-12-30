'use client'

import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  BusFront,
  CircleHelp,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  LoaderCircle,
  MapPin,
  Newspaper,
  Phone,
  Search,
  ShieldCheck,
  Siren,
  Sparkles,
  Wrench,
  Zap
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

type GuideCategory = {
  id: string
  title: string
  slug: string
  description?: string
  icon?: string
  order?: number
}

type GuideItem = {
  id: string
  title: string
  slug: string
  description: string
  categoryId?: string
  categorySlug?: string
  categoryName?: string
  type?: string
  institution?: string
  address?: string
  neighborhood?: string
  location?: string
  phone?: string
  whatsapp?: string
  website?: string
  applicationUrl?: string
  scheduleUrl?: string
  sourceUrl?: string
  instagram?: string
  facebook?: string
  youtube?: string
  sourceType?: string
  coverage?: string
  operator?: string
  serviceType?: string
  origin?: string
  destination?: string
  information?: string
  featured?: boolean
  order?: number
  severity?: 'info' | 'warning' | 'critical'
  startsAt?: string
  endsAt?: string
}

type GuideApiData = {
  categories?: GuideCategory[]
  services?: GuideItem[]
  transport?: GuideItem[]
  sources?: GuideItem[]
  alerts?: GuideItem[]
}

const ICONS: Record<string, typeof BriefcaseBusiness> = {
  emprego: BriefcaseBusiness,
  cursos: GraduationCap,
  saude: HeartPulse,
  transporte: BusFront,
  utilidades: Wrench,
  noticias: Newspaper
}

const FALLBACK_ICONS = [
  BriefcaseBusiness,
  GraduationCap,
  HeartPulse,
  BusFront,
  Wrench,
  Newspaper
]

const QUICK_CATEGORIES = [
  { slug: 'emprego', label: 'Trabalho', icon: BriefcaseBusiness },
  { slug: 'cursos', label: 'Cursos', icon: GraduationCap },
  { slug: 'transporte', label: 'Transporte', icon: BusFront },
  { slug: 'utilidades', label: 'Serviços', icon: Wrench }
]

const EMERGENCY_CONTACTS = [
  {
    title: 'SAMU',
    description: 'Urgências e emergências médicas',
    number: '192',
    icon: HeartPulse
  },
  {
    title: 'Polícia Militar',
    description: 'Emergências policiais',
    number: '190',
    icon: ShieldCheck
  },
  {
    title: 'Corpo de Bombeiros',
    description: 'Incêndios e salvamentos',
    number: '193',
    icon: Siren
  },
  {
    title: 'Neoenergia Coelba',
    description: 'Emergências com energia elétrica',
    number: '116',
    icon: Zap
  }
]

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function getCategorySlug(item: GuideItem) {
  return item.categorySlug || item.categoryName || ''
}

/**
 * Resolve a categoria das fontes de notícia.
 * Alguns registros podem ter apenas categoryId, enquanto outros
 * já possuem categorySlug ou categoryName.
 */
function getSourceCategorySlug(item: GuideItem, categories: GuideCategory[]) {
  const category = categories.find(category => category.id === item.categoryId)

  const value =
    item.categorySlug ||
    category?.slug ||
    item.categoryName ||
    category?.title ||
    ''

  return normalizeText(value).trim().replace(/\s+/g, '-')
}

function getItemHref(item: GuideItem) {
  return (
    item.applicationUrl ||
    item.scheduleUrl ||
    item.website ||
    item.instagram ||
    item.sourceUrl ||
    ''
  )
}

function isSafeExternalUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function ExternalLinkAction({
  href,
  children,
  subtle = false
}: {
  href: string
  children: React.ReactNode
  subtle?: boolean
}) {
  if (!href || !isSafeExternalUrl(href)) return null

  return (
    <a
      href={href}
      target='_blank'
      rel='noopener noreferrer'
      className={`inline-flex items-center gap-2 text-sm font-bold transition ${
        subtle
          ? 'text-base-content/65 hover:text-primary'
          : 'text-primary hover:gap-3'
      }`}>
      {children}
      <ArrowUpRight size={16} />
    </a>
  )
}

function SectionEyebrow({
  children,
  light = false
}: {
  children: React.ReactNode
  light?: boolean
}) {
  return (
    <p
      className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
        light ? 'text-[#D8B879]' : 'text-secondary'
      }`}>
      {children}
    </p>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
  light = false
}: {
  eyebrow: string
  title: string
  description?: string
  light?: boolean
}) {
  return (
    <div className='max-w-2xl'>
      <SectionEyebrow light={light}>{eyebrow}</SectionEyebrow>

      <h2
        className={`mt-2 font-display text-3xl leading-tight sm:text-4xl ${
          light ? 'text-white' : 'text-primary'
        }`}>
        {title}
      </h2>

      {description && (
        <p
          className={`mt-3 max-w-xl text-sm leading-7 ${
            light ? 'text-white/65' : 'text-base-content/60'
          }`}>
          {description}
        </p>
      )}
    </div>
  )
}

function ServiceFeature({ item, index }: { item: GuideItem; index: number }) {
  const href = getItemHref(item)

  return (
    <article className='group grid gap-3 border-b border-base-300 py-5 last:border-0 sm:grid-cols-[42px_1fr_auto] sm:items-center sm:gap-5'>
      <span className='font-display text-2xl text-[#C49A50]'>
        {String(index + 1).padStart(2, '0')}
      </span>

      <div className='min-w-0'>
        <div className='flex flex-wrap items-center gap-2'>
          <h3 className='font-semibold text-base-content'>{item.title}</h3>

          {item.featured && (
            <span className='rounded-full bg-[#C49A50]/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#876326]'>
              Destaque
            </span>
          )}
        </div>

        {item.institution && (
          <p className='mt-1 text-xs font-semibold text-secondary'>
            {item.institution}
          </p>
        )}

        <p className='mt-2 line-clamp-2 text-sm leading-6 text-base-content/60'>
          {item.description}
        </p>
      </div>

      {href && isSafeExternalUrl(href) ? (
        <ExternalLinkAction href={href} subtle>
          Acessar
        </ExternalLinkAction>
      ) : item.phone ? (
        <a
          href={`tel:${item.phone.replace(/[^\d+]/g, '')}`}
          className='text-sm font-bold text-primary'>
          {item.phone}
        </a>
      ) : null}
    </article>
  )
}

function CourseCard({ item }: { item: GuideItem }) {
  const href = getItemHref(item)

  return (
    <article className='flex min-h-[250px] flex-col rounded-2xl bg-[#F4EBDD] p-5 sm:p-6'>
      <div className='flex items-center justify-between'>
        <span className='rounded-full bg-white/70 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-[#876326]'>
          {item.type || 'Formação'}
        </span>

        <GraduationCap size={21} className='text-[#98733A]' />
      </div>

      <h3 className='mt-7 font-display text-xl leading-snug text-[#173F38]'>
        {item.title}
      </h3>

      {item.institution && (
        <p className='mt-2 text-xs font-semibold text-[#876326]'>
          {item.institution}
        </p>
      )}

      <p className='mt-3 flex-1 text-sm leading-6 text-[#292A26]/65'>
        {item.description}
      </p>

      {href && isSafeExternalUrl(href) && (
        <div className='mt-5 border-t border-[#173F38]/10 pt-4'>
          <ExternalLinkAction href={href}>
            Conhecer oportunidade
          </ExternalLinkAction>
        </div>
      )}
    </article>
  )
}

function TransportCard({ item }: { item: GuideItem }) {
  const href = getItemHref(item)
  const route = [item.origin, item.destination].filter(Boolean).join(' → ')

  return (
    <article className='rounded-2xl border border-white/15 bg-white/[0.06] p-5 transition hover:bg-white/[0.1]'>
      <div className='flex items-start justify-between gap-3'>
        <span className='rounded-full bg-[#D8B879]/15 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-[#D8B879]'>
          {item.serviceType || item.type || 'Mobilidade'}
        </span>

        <BusFront size={20} className='text-[#D8B879]' />
      </div>

      <h3 className='mt-5 font-semibold text-white'>{item.title}</h3>

      {route && (
        <p className='mt-2 flex items-center gap-2 text-xs font-medium text-[#D8B879]'>
          <MapPin size={13} />
          {route}
        </p>
      )}

      <p className='mt-3 text-sm leading-6 text-white/60'>{item.description}</p>

      {(item.operator || item.institution) && (
        <p className='mt-4 text-xs text-white/45'>
          Operação: {item.operator || item.institution}
        </p>
      )}

      {href && isSafeExternalUrl(href) && (
        <a
          href={href}
          target='_blank'
          rel='noopener noreferrer'
          className='mt-5 inline-flex items-center gap-2 border-t border-white/10 pt-4 text-sm font-bold text-[#D8B879]'>
          Consultar informações
          <ArrowUpRight size={16} />
        </a>
      )}
    </article>
  )
}

function UtilityRow({ item }: { item: GuideItem }) {
  const href = getItemHref(item)

  return (
    <article className='flex flex-col gap-3 border-b border-base-300 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between'>
      <div className='min-w-0'>
        <h3 className='text-sm font-semibold text-base-content'>
          {item.title}
        </h3>

        <p className='mt-1 line-clamp-2 text-xs leading-5 text-base-content/55'>
          {item.description}
        </p>

        {item.institution && (
          <p className='mt-1 text-[11px] font-medium text-secondary'>
            {item.institution}
          </p>
        )}
      </div>

      <div className='flex shrink-0 items-center gap-4'>
        {item.phone && (
          <a
            href={`tel:${item.phone.replace(/[^\d+]/g, '')}`}
            className='text-xs font-bold text-primary'>
            {item.phone}
          </a>
        )}

        {href && isSafeExternalUrl(href) && (
          <ExternalLinkAction href={href} subtle>
            Acessar
          </ExternalLinkAction>
        )}
      </div>
    </article>
  )
}

function SourceCard({ item }: { item: GuideItem }) {
  const href = getItemHref(item)

  return (
    <article className='flex min-h-[210px] flex-col border-l-2 border-[#C49A50] bg-white/[0.055] p-5'>
      <div className='flex items-center justify-between gap-3'>
        <span className='text-[9px] font-bold uppercase tracking-[0.16em] text-[#D8B879]'>
          {item.sourceType || 'Canal de informação'}
        </span>

        <Newspaper size={18} className='text-white/45' />
      </div>

      <h3 className='mt-5 font-display text-xl text-white'>{item.title}</h3>

      <p className='mt-2 flex-1 text-sm leading-6 text-white/60'>
        {item.description}
      </p>

      {item.coverage && (
        <p className='mt-4 text-[11px] text-white/40'>
          Cobertura: {item.coverage}
        </p>
      )}

      {href && isSafeExternalUrl(href) && (
        <a
          href={href}
          target='_blank'
          rel='noopener noreferrer'
          className='mt-5 inline-flex items-center gap-2 border-t border-white/10 pt-4 text-sm font-bold text-[#D8B879]'>
          Acompanhar publicações
          <ExternalLink size={14} />
        </a>
      )}
    </article>
  )
}

export default function GuiaDoMoradorPage() {
  const [data, setData] = useState<GuideApiData>({
    categories: [],
    services: [],
    transport: [],
    sources: [],
    alerts: []
  })

  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('todos')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  // O horário só é calculado no navegador, depois da montagem.
  // Isso evita o uso instável de Date.now() durante o prerender.
  const [currentTime, setCurrentTime] = useState<number | null>(null)

  useEffect(() => {
    setCurrentTime(Date.now())
  }, [])

  useEffect(() => {
    let active = true

    async function loadGuide() {
      try {
        const response = await fetch('/api/admin/guide', {
          cache: 'no-store'
        })

        if (!response.ok) {
          throw new Error('Não foi possível carregar o Guia.')
        }

        const result = await response.json()
        const payload = result.data ?? result

        if (!active) return

        setData({
          categories: Array.isArray(payload.categories)
            ? payload.categories
            : [],
          services: Array.isArray(payload.services) ? payload.services : [],
          transport: Array.isArray(payload.transport) ? payload.transport : [],
          sources: Array.isArray(payload.sources) ? payload.sources : [],
          alerts: Array.isArray(payload.alerts) ? payload.alerts : []
        })
      } catch {
        if (active) {
          setLoadError(true)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadGuide()

    return () => {
      active = false
    }
  }, [])

  const categories = useMemo(
    () =>
      [...(data.categories ?? [])].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0)
      ),
    [data.categories]
  )

  const allServices = useMemo(
    () =>
      [...(data.services ?? [])].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0)
      ),
    [data.services]
  )

  const employmentItems = useMemo(
    () => allServices.filter(item => getCategorySlug(item) === 'emprego'),
    [allServices]
  )

  const courseItems = useMemo(
    () => allServices.filter(item => getCategorySlug(item) === 'cursos'),
    [allServices]
  )

  const utilityItems = useMemo(
    () => allServices.filter(item => getCategorySlug(item) === 'utilidades'),
    [allServices]
  )

  const healthItems = useMemo(
    () => allServices.filter(item => getCategorySlug(item) === 'saude'),
    [allServices]
  )

  const transportItems = useMemo(
    () =>
      [...(data.transport ?? [])].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0)
      ),
    [data.transport]
  )

  const sourceItems = useMemo(
    () =>
      [...(data.sources ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [data.sources]
  )

  // Sem currentTime, nenhum aviso é avaliado durante o prerender.
  const activeAlerts = useMemo(() => {
    if (currentTime === null) {
      return []
    }

    return (data.alerts ?? []).filter(item => {
      const start = item.startsAt ? new Date(item.startsAt).getTime() : 0

      const end = item.endsAt ? new Date(item.endsAt).getTime() : Infinity

      const validStart = Number.isFinite(start) ? start : 0
      const validEnd = Number.isFinite(end) ? end : Infinity

      return validStart <= currentTime && validEnd >= currentTime
    })
  }, [data.alerts, currentTime])

  const isFiltering = search.trim().length > 0 || activeCategory !== 'todos'

  const filteredServices = useMemo(() => {
    const term = normalizeText(search.trim())

    return allServices.filter(item => {
      const matchesCategory =
        activeCategory === 'todos' || getCategorySlug(item) === activeCategory

      const searchable = normalizeText(
        [
          item.title,
          item.description,
          item.institution,
          item.type,
          item.location,
          item.neighborhood,
          item.address,
          item.phone
        ]
          .filter(Boolean)
          .join(' ')
      )

      return matchesCategory && (!term || searchable.includes(term))
    })
  }, [allServices, search, activeCategory])

  const filteredTransport = useMemo(() => {
    if (activeCategory !== 'todos' && activeCategory !== 'transporte') {
      return []
    }

    const term = normalizeText(search.trim())

    return transportItems.filter(item => {
      if (!term) return true

      return normalizeText(
        [
          item.title,
          item.description,
          item.operator,
          item.institution,
          item.origin,
          item.destination,
          item.location
        ]
          .filter(Boolean)
          .join(' ')
      ).includes(term)
    })
  }, [transportItems, search, activeCategory])

  const filteredSources = useMemo(() => {
    const term = normalizeText(search.trim())

    return sourceItems.filter(item => {
      const matchesCategory =
        activeCategory === 'todos' ||
        getSourceCategorySlug(item, categories) === activeCategory

      const searchable = normalizeText(
        [
          item.title,
          item.description,
          item.sourceType,
          item.coverage,
          item.categoryName,
          item.institution
        ]
          .filter(Boolean)
          .join(' ')
      )

      return matchesCategory && (!term || searchable.includes(term))
    })
  }, [sourceItems, categories, search, activeCategory])

  function selectCategory(slug: string) {
    setActiveCategory(slug)
    setSearch('')

    document.getElementById('guide-results')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }

  function clearFilters() {
    setActiveCategory('todos')
    setSearch('')
  }

  return (
    <main className='min-h-screen overflow-hidden bg-base-100'>
      {/* Abertura */}
      <section className='relative isolate overflow-hidden bg-[#102E29] text-white'>
        <div className='pointer-events-none absolute -right-32 -top-36 size-[500px] rounded-full border border-white/[0.08]' />
        <div className='pointer-events-none absolute -right-12 -top-16 size-[340px] rounded-full border border-white/[0.08]' />
        <div className='pointer-events-none absolute -bottom-48 left-[20%] size-[480px] rounded-full bg-[#C49A50]/10 blur-3xl' />
        <div className='pointer-events-none absolute bottom-0 right-[12%] hidden h-40 w-px bg-gradient-to-b from-transparent via-[#D8B879]/40 to-transparent lg:block' />

        <div className='relative mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:px-10 lg:pt-20'>
          <div className='grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-end'>
            <div>
              <div className='mb-7 inline-flex items-center gap-2 border-b border-[#D8B879]/40 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D8B879]'>
                <MapPin size={13} />
                Feito para quem vive São Francisco do Conde
              </div>

              <h1 className='max-w-3xl font-display text-[2.65rem] leading-[1.05] sm:text-6xl lg:text-[4.4rem]'>
                A cidade é nossa.
                <span className='mt-1 block text-[#D8B879]'>
                  A informação também.
                </span>
              </h1>

              <p className='mt-6 max-w-xl text-sm leading-7 text-white/65 sm:text-base'>
                Um ponto de encontro com informações úteis para a vida em São
                Francisco do Conde. Oportunidades, serviços, mobilidade e
                caminhos para o dia a dia de quem faz parte daqui.
              </p>
            </div>

            <div className='relative lg:pb-2'>
              <div className='border-l border-[#D8B879]/50 pl-5 sm:pl-7'>
                <p className='font-display text-2xl leading-snug text-white sm:text-3xl'>
                  Informação perto de você. Mais facilidade para viver a cidade.
                </p>

                <p className='mt-4 text-xs leading-6 text-white/45'>
                  Um guia independente, organizado para aproximar moradores dos
                  serviços, instituições e oportunidades disponíveis.
                </p>
              </div>

              <div className='mt-8 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D8B879]'>
                <span className='h-px w-8 bg-[#D8B879]' />
                Guia do Morador · SFC
              </div>
            </div>
          </div>

          <div className='mt-12 max-w-3xl'>
            <label
              htmlFor='guide-search'
              className='mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-white/55'>
              O que você precisa encontrar?
            </label>

            <div className='flex min-h-[62px] items-center gap-3 rounded-xl bg-white p-2 pl-4 text-[#292A26] shadow-2xl shadow-black/15'>
              <Search size={20} className='shrink-0 text-primary/60' />

              <input
                id='guide-search'
                type='search'
                value={search}
                onChange={event => {
                  setSearch(event.target.value)
                  setActiveCategory('todos')
                }}
                onKeyDown={event => {
                  if (event.key === 'Enter') {
                    document
                      .getElementById('guide-results')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                }}
                placeholder='Emprego, curso, ônibus, atendimento...'
                className='min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#292A26]/40'
              />

              {search && (
                <button
                  type='button'
                  onClick={clearFilters}
                  className='rounded-lg px-3 py-2 text-xs font-bold text-primary hover:bg-primary/5'>
                  Limpar
                </button>
              )}

              <button
                type='button'
                onClick={() =>
                  document
                    .getElementById('guide-results')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
                className='flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-white transition hover:bg-secondary'
                aria-label='Pesquisar no guia'>
                <ArrowRight size={19} />
              </button>
            </div>

            <p className='mt-3 text-[11px] text-white/40'>
              Busque por assunto, instituição, localidade ou tipo de serviço.
            </p>
          </div>

          <div className='mt-12 grid grid-cols-2 border-t border-white/10 sm:grid-cols-4'>
            {QUICK_CATEGORIES.map((item, index) => {
              const Icon = item.icon

              return (
                <button
                  key={item.slug}
                  type='button'
                  onClick={() => selectCategory(item.slug)}
                  className={`group flex items-center gap-3 py-5 text-left transition hover:text-[#D8B879] ${
                    index % 2 === 0 ? 'pr-3' : 'pl-3 sm:pl-5'
                  } ${
                    index < 2 ? 'border-b border-white/10 sm:border-b-0' : ''
                  } ${
                    index > 0 ? 'sm:border-l sm:border-white/10 sm:pl-5' : ''
                  }`}>
                  <Icon size={20} className='shrink-0 text-[#D8B879]' />

                  <span className='text-sm font-semibold'>{item.label}</span>

                  <ArrowUpRight
                    size={14}
                    className='ml-auto text-white/35 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#D8B879]'
                  />
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Avisos */}
      {activeAlerts.length > 0 && (
        <section className='border-b border-amber-300/50 bg-[#FFF5DC] text-[#5E4215]'>
          <div className='mx-auto max-w-7xl px-5 py-4 sm:px-8 lg:px-10'>
            <div className='flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em]'>
              <CircleHelp size={15} />
              Avisos importantes
            </div>

            <div className='mt-3 grid gap-3 md:grid-cols-2'>
              {activeAlerts.map(alert => (
                <article
                  key={alert.id}
                  className='border-l-2 border-amber-500 pl-3'>
                  <h2 className='text-sm font-bold'>{alert.title}</h2>

                  <p className='mt-1 text-xs leading-5 text-[#5E4215]/75'>
                    {alert.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categorias */}
      <section className='mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10'>
        <div className='flex flex-col justify-between gap-5 sm:flex-row sm:items-end'>
          <SectionHeading
            eyebrow='Cada necessidade, um caminho'
            title='Por onde você quer começar?'
            description='Escolha um assunto e encontre informações organizadas para facilitar sua busca.'
          />

          <button
            type='button'
            onClick={clearFilters}
            className='inline-flex items-center gap-2 self-start pb-1 text-xs font-bold text-primary hover:text-secondary sm:self-auto'>
            Ver todas as informações
            <ArrowRight size={15} />
          </button>
        </div>

        {loading ? (
          <div className='flex justify-center py-12'>
            <LoaderCircle className='animate-spin text-primary' size={28} />
          </div>
        ) : (
          <div className='mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-base-300 bg-base-300 sm:grid-cols-3 lg:grid-cols-6'>
            {categories.map((category, index) => {
              const Icon =
                ICONS[category.slug] ||
                FALLBACK_ICONS[index % FALLBACK_ICONS.length]

              const selected = activeCategory === category.slug

              return (
                <button
                  key={category.id}
                  type='button'
                  onClick={() =>
                    selectCategory(selected ? 'todos' : category.slug)
                  }
                  className={`group min-h-[145px] bg-base-100 p-4 text-left transition sm:p-5 ${
                    selected ? 'bg-primary text-white' : 'hover:bg-base-200'
                  }`}>
                  <span
                    className={`flex size-10 items-center justify-center rounded-xl ${
                      selected
                        ? 'bg-white/15 text-white'
                        : 'bg-primary/10 text-primary'
                    }`}>
                    <Icon size={19} />
                  </span>

                  <span className='mt-5 block text-sm font-bold'>
                    {category.title}
                  </span>

                  <span
                    className={`mt-1 block line-clamp-2 text-[10px] leading-4 ${
                      selected ? 'text-white/65' : 'text-base-content/45'
                    }`}>
                    {category.description}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* Resultados */}
      {isFiltering && (
        <section
          id='guide-results'
          className='scroll-mt-8 border-y border-base-300 bg-base-200/50'>
          <div className='mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10'>
            <div className='flex flex-wrap items-end justify-between gap-4'>
              <div>
                <SectionEyebrow>Resultado da sua busca</SectionEyebrow>

                <h2 className='mt-2 font-display text-3xl text-primary'>
                  {search.trim()
                    ? 'Encontramos estas informações'
                    : categories.find(item => item.slug === activeCategory)
                        ?.title || 'Informações'}
                </h2>

                <p className='mt-2 text-xs text-base-content/55'>
                  {filteredServices.length +
                    filteredTransport.length +
                    filteredSources.length}{' '}
                  {filteredServices.length +
                    filteredTransport.length +
                    filteredSources.length ===
                  1
                    ? 'resultado encontrado'
                    : 'resultados encontrados'}
                </p>
              </div>

              <button
                type='button'
                onClick={clearFilters}
                className='btn btn-ghost btn-sm gap-2'>
                Limpar filtros
                <ArrowRight size={14} />
              </button>
            </div>

            {filteredServices.length +
              filteredTransport.length +
              filteredSources.length >
            0 ? (
              <div className='mt-7 grid gap-3 md:grid-cols-2 xl:grid-cols-3'>
                {[...filteredServices, ...filteredTransport].map(item => {
                  const href = getItemHref(item)

                  return (
                    <article
                      key={item.id}
                      className='flex min-h-[210px] flex-col rounded-xl border border-base-300 bg-base-100 p-5'>
                      <div className='flex items-center justify-between gap-3'>
                        <span className='rounded-full bg-primary/10 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-primary'>
                          {item.type ||
                            item.serviceType ||
                            item.categoryName ||
                            'Informação'}
                        </span>

                        {item.featured && (
                          <span className='text-[9px] font-bold uppercase tracking-wider text-[#98733A]'>
                            Destaque
                          </span>
                        )}
                      </div>

                      <h3 className='mt-4 font-semibold text-base-content'>
                        {item.title}
                      </h3>

                      <p className='mt-2 flex-1 text-sm leading-6 text-base-content/60'>
                        {item.description}
                      </p>

                      {item.institution && (
                        <p className='mt-3 text-xs font-semibold text-secondary'>
                          {item.institution}
                        </p>
                      )}

                      {item.phone && (
                        <a
                          href={`tel:${item.phone.replace(/[^\d+]/g, '')}`}
                          className='mt-3 text-xs font-bold text-primary'>
                          {item.phone}
                        </a>
                      )}

                      {href && isSafeExternalUrl(href) && (
                        <div className='mt-4 border-t border-base-300 pt-4'>
                          <ExternalLinkAction href={href}>
                            Acessar informação
                          </ExternalLinkAction>
                        </div>
                      )}
                    </article>
                  )
                })}

                {filteredSources.map(item => {
                  const href = getItemHref(item)

                  return (
                    <article
                      key={`source-${item.id}`}
                      className='flex min-h-[210px] flex-col rounded-xl border border-base-300 bg-base-100 p-5'>
                      <div className='flex items-center justify-between gap-3'>
                        <span className='rounded-full bg-primary/10 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-primary'>
                          {item.sourceType || 'Canal de informação'}
                        </span>

                        <Newspaper
                          size={18}
                          className='shrink-0 text-secondary'
                        />
                      </div>

                      <h3 className='mt-4 font-semibold text-base-content'>
                        {item.title}
                      </h3>

                      <p className='mt-2 flex-1 text-sm leading-6 text-base-content/60'>
                        {item.description}
                      </p>

                      {item.coverage && (
                        <p className='mt-3 text-xs text-base-content/50'>
                          Cobertura: {item.coverage}
                        </p>
                      )}

                      {href && isSafeExternalUrl(href) && (
                        <div className='mt-4 border-t border-base-300 pt-4'>
                          <ExternalLinkAction href={href}>
                            Acompanhar publicações
                          </ExternalLinkAction>
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className='mt-7 rounded-2xl border border-dashed border-base-300 bg-base-100 px-6 py-12 text-center'>
                <CircleHelp
                  size={27}
                  className='mx-auto text-base-content/30'
                />

                <h3 className='mt-3 font-semibold text-base-content'>
                  Não encontramos esse conteúdo
                </h3>

                <p className='mt-1 text-sm text-base-content/55'>
                  Experimente outra palavra ou escolha uma categoria diferente.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Oportunidades */}
      {!isFiltering && employmentItems.length > 0 && (
        <section className='border-y border-base-300 bg-[#F4F1E9]'>
          <div className='mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16 lg:px-10'>
            <div className='flex flex-col justify-between'>
              <SectionHeading
                eyebrow='Trabalho e renda'
                title='Novos caminhos começam com uma oportunidade.'
                description='Acompanhe iniciativas, plataformas e oportunidades profissionais na cidade, no Recôncavo e em toda a Bahia.'
              />

              <button
                type='button'
                onClick={() => selectCategory('emprego')}
                className='mt-7 inline-flex items-center gap-2 self-start text-sm font-bold text-primary'>
                Explorar oportunidades
                <ArrowUpRight size={17} />
              </button>
            </div>

            <div className='border-t border-base-300 lg:border-l lg:border-t-0 lg:pl-8'>
              {employmentItems.slice(0, 4).map((item, index) => (
                <ServiceFeature key={item.id} item={item} index={index} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Cursos */}
      {!isFiltering && courseItems.length > 0 && (
        <section className='mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10'>
          <div className='flex flex-col justify-between gap-5 sm:flex-row sm:items-end'>
            <SectionHeading
              eyebrow='Conhecimento abre portas'
              title='Aprender também transforma a cidade.'
              description='Cursos, capacitações e plataformas para desenvolver habilidades e abrir novas possibilidades.'
            />

            <button
              type='button'
              onClick={() => selectCategory('cursos')}
              className='inline-flex items-center gap-2 self-start text-xs font-bold text-primary sm:self-auto'>
              Ver todos os cursos
              <ArrowRight size={15} />
            </button>
          </div>

          <div className='mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {courseItems.slice(0, 6).map(item => (
              <CourseCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Transporte */}
      {!isFiltering && transportItems.length > 0 && (
        <section className='relative overflow-hidden bg-[#102E29] text-white'>
          <div className='pointer-events-none absolute -right-20 -top-24 size-80 rounded-full border border-white/10' />

          <div className='pointer-events-none absolute -bottom-40 left-1/3 size-96 rounded-full bg-[#C49A50]/[0.07] blur-3xl' />

          <div className='relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10'>
            <div className='flex flex-col justify-between gap-5 sm:flex-row sm:items-end'>
              <SectionHeading
                eyebrow='Mobilidade e deslocamento'
                title='A cidade se conecta por muitos caminhos.'
                description='Consulte informações sobre transporte e opções de deslocamento entre São Francisco do Conde e a região.'
                light
              />

              <button
                type='button'
                onClick={() => selectCategory('transporte')}
                className='inline-flex items-center gap-2 self-start text-xs font-bold text-[#D8B879] sm:self-auto'>
                Ver informações de transporte
                <ArrowUpRight size={15} />
              </button>
            </div>

            <div className='mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3'>
              {transportItems.slice(0, 6).map(item => (
                <TransportCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Serviços e saúde */}
      {!isFiltering && (utilityItems.length > 0 || healthItems.length > 0) && (
        <section className='mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10'>
          <div className='grid gap-10 lg:grid-cols-2 lg:gap-16'>
            {utilityItems.length > 0 && (
              <div>
                <div className='flex items-end justify-between gap-3'>
                  <SectionHeading
                    eyebrow='Para resolver o dia a dia'
                    title='Serviços essenciais'
                  />

                  <Wrench size={23} className='mb-1 shrink-0 text-[#C49A50]' />
                </div>

                <div className='mt-5 border-t border-base-300'>
                  {utilityItems.slice(0, 5).map(item => (
                    <UtilityRow key={item.id} item={item} />
                  ))}
                </div>

                <button
                  type='button'
                  onClick={() => selectCategory('utilidades')}
                  className='mt-4 inline-flex items-center gap-2 text-xs font-bold text-primary'>
                  Mais serviços
                  <ArrowRight size={14} />
                </button>
              </div>
            )}

            {healthItems.length > 0 && (
              <div className='rounded-2xl bg-[#E9EFEB] p-5 sm:p-7'>
                <div className='flex items-start justify-between gap-4'>
                  <SectionHeading
                    eyebrow='Cuidado e bem-estar'
                    title='Saúde e atendimento'
                  />

                  <span className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white'>
                    <HeartPulse size={21} />
                  </span>
                </div>

                <div className='mt-5 divide-y divide-primary/10'>
                  {healthItems.slice(0, 4).map(item => {
                    const href = getItemHref(item)

                    return (
                      <article key={item.id} className='py-4 first:pt-0'>
                        <h3 className='text-sm font-bold text-[#173F38]'>
                          {item.title}
                        </h3>

                        <p className='mt-1 text-xs leading-5 text-[#173F38]/60'>
                          {item.description}
                        </p>

                        <div className='mt-2 flex flex-wrap items-center gap-4'>
                          {item.phone && (
                            <a
                              href={`tel:${item.phone.replace(/[^\d+]/g, '')}`}
                              className='text-xs font-bold text-primary'>
                              {item.phone}
                            </a>
                          )}

                          {href && isSafeExternalUrl(href) && (
                            <ExternalLinkAction href={href} subtle>
                              Mais informações
                            </ExternalLinkAction>
                          )}
                        </div>
                      </article>
                    )
                  })}
                </div>

                <button
                  type='button'
                  onClick={() => selectCategory('saude')}
                  className='mt-2 inline-flex items-center gap-2 text-xs font-bold text-primary'>
                  Consultar saúde e atendimento
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Fontes de informação */}
      {!isFiltering && sourceItems.length > 0 && (
        <section className='bg-[#173F38] text-white'>
          <div className='mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10'>
            <div className='grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end'>
              <SectionHeading
                eyebrow='Notícias e informação'
                title='O que acontece por aqui também importa.'
                description='Canais e veículos para acompanhar notícias de São Francisco do Conde, do Recôncavo e da Bahia.'
                light
              />

              <div className='flex items-center gap-3 border-l border-white/15 pl-5 text-xs leading-6 text-white/50'>
                <Newspaper size={24} className='shrink-0 text-[#D8B879]' />

                <p>
                  Reunimos fontes externas para facilitar o acesso à informação.
                  A publicação e a apuração das notícias são de responsabilidade
                  de cada veículo.
                </p>
              </div>
            </div>

            <div className='mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
              {sourceItems.slice(0, 6).map(item => (
                <SourceCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Telefones de emergência */}
      <section className='border-b border-base-300 bg-[#F4F1E9]'>
        <div className='mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10'>
          <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-end'>
            <div>
              <SectionEyebrow>Guarde estes contatos</SectionEyebrow>

              <h2 className='mt-2 font-display text-2xl text-primary sm:text-3xl'>
                Em uma emergência, saiba a quem recorrer.
              </h2>
            </div>

            <span className='text-xs text-base-content/45'>
              Telefones de atendimento emergencial
            </span>
          </div>

          <div className='mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-base-300 bg-base-300 lg:grid-cols-4'>
            {EMERGENCY_CONTACTS.map(contact => {
              const Icon = contact.icon

              return (
                <a
                  key={contact.number}
                  href={`tel:${contact.number}`}
                  className='group bg-base-100 p-4 transition hover:bg-primary hover:text-white sm:p-5'>
                  <div className='flex items-center justify-between gap-2'>
                    <Icon
                      size={20}
                      className='text-primary transition group-hover:text-[#D8B879]'
                    />

                    <Phone
                      size={14}
                      className='text-base-content/25 group-hover:text-white/50'
                    />
                  </div>

                  <h3 className='mt-5 text-sm font-bold'>{contact.title}</h3>

                  <p className='mt-1 min-h-8 text-[10px] leading-4 text-base-content/50 group-hover:text-white/60'>
                    {contact.description}
                  </p>

                  <span className='mt-3 block font-display text-3xl text-primary group-hover:text-[#D8B879]'>
                    {contact.number}
                  </span>
                </a>
              )
            })}
          </div>
        </div>
      </section>

      {/* Fechamento identitário */}
      <section className='relative overflow-hidden bg-[#102E29] text-white'>
        <div className='pointer-events-none absolute -right-20 -top-28 size-80 rounded-full border border-white/10' />

        <div className='mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10'>
          <div className='grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center'>
            <div className='max-w-2xl'>
              <div className='flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D8B879]'>
                <Sparkles size={14} />
                Um guia feito para fazer parte
              </div>

              <h2 className='mt-4 font-display text-3xl leading-tight sm:text-4xl'>
                Conhecer os caminhos também é uma forma de cuidar da nossa
                cidade.
              </h2>

              <p className='mt-4 text-sm leading-7 text-white/60'>
                Este espaço reúne informações para aproximar os moradores dos
                serviços, oportunidades e iniciativas que fazem parte da vida em
                São Francisco do Conde.
              </p>
            </div>

            <button
              type='button'
              onClick={clearFilters}
              className='btn h-12 border-0 bg-[#D8B879] px-6 text-[#173F38] hover:bg-white'>
              Explorar o guia
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Nota de transparência */}
      <section className='bg-base-100'>
        <div className='mx-auto max-w-7xl px-5 py-7 sm:px-8 lg:px-10'>
          <div className='flex items-start gap-3'>
            <ShieldCheck
              size={18}
              className='mt-0.5 shrink-0 text-primary/65'
            />

            <div>
              <h2 className='text-xs font-bold text-base-content'>
                Sobre este Guia
              </h2>

              <p className='mt-1 max-w-4xl text-[11px] leading-5 text-base-content/50'>
                O Guia do Morador é uma iniciativa independente do portal SFC —
                A Joia do Recôncavo. Não representa a Prefeitura, a Câmara ou
                qualquer órgão citado. Os serviços, horários e atendimentos são
                de responsabilidade das instituições indicadas. Antes de se
                deslocar ou tomar decisões, confirme as informações nos canais
                responsáveis.
              </p>

              {loadError && (
                <p className='mt-2 text-xs font-medium text-error'>
                  Não foi possível atualizar os dados agora. Tente novamente
                  mais tarde.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
