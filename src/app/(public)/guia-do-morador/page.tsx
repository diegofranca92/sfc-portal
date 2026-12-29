'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  BusFront,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  MapPin,
  Newspaper,
  Phone,
  Search,
  ShieldCheck,
  Siren,
  Wrench,
  Zap,
  LoaderCircle
} from 'lucide-react'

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
  { slug: 'emprego', label: 'Emprego', icon: BriefcaseBusiness },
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

function ExternalAction({
  href,
  children
}: {
  href: string
  children: React.ReactNode
}) {
  if (!href || !isSafeExternalUrl(href)) return null

  return (
    <a
      href={href}
      target='_blank'
      rel='noopener noreferrer'
      className='mt-5 inline-flex items-center justify-between border-t border-base-300 pt-4 text-sm font-semibold text-primary'
    >
      {children}
      <ArrowUpRight size={17} />
    </a>
  )
}

function HorizontalCarousel({
  title,
  subtitle,
  items,
  categoryName,
  accent = 'green'
}: {
  title: string
  subtitle: string
  items: GuideItem[]
  categoryName: string
  accent?: 'green' | 'gold' | 'blue'
}) {
  const [position, setPosition] = useState(0)
  const accentClass =
    accent === 'gold'
      ? 'bg-[#C49A50]/15 text-[#876326]'
      : accent === 'blue'
        ? 'bg-secondary/10 text-secondary'
        : 'bg-primary/10 text-primary'

  if (items.length === 0) return null

  function move(direction: number) {
    const element = document.getElementById(`carousel-${title}`)
    if (!element) return

    element.scrollBy({
      left: direction * Math.max(280, element.clientWidth * 0.8),
      behavior: 'smooth'
    })

    setPosition(current => Math.max(0, current + direction))
  }

  return (
    <section className='py-12 sm:py-14'>
      <div className='mb-6 flex flex-wrap items-end justify-between gap-4'>
        <div>
          <p className='text-[11px] font-bold uppercase tracking-[0.2em] text-secondary'>
            {subtitle}
          </p>
          <h2 className='mt-2 font-display text-3xl text-primary sm:text-4xl'>
            {title}
          </h2>
        </div>

        <div className='flex items-center gap-2'>
          <span className='mr-2 text-xs text-base-content/50'>
            {items.length} {items.length === 1 ? 'item' : 'itens'}
          </span>
          <button
            type='button'
            aria-label={`Voltar em ${title}`}
            onClick={() => move(-1)}
            className='btn btn-circle btn-sm border-base-300 bg-base-100'
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type='button'
            aria-label={`Avançar em ${title}`}
            onClick={() => move(1)}
            className='btn btn-circle btn-sm border-base-300 bg-base-100'
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div
        id={`carousel-${title}`}
        className='flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4'
      >
        {items.map(item => {
          const href = getItemHref(item)

          return (
            <article
              key={item.id}
              className='group flex w-[min(86vw,350px)] shrink-0 snap-start flex-col rounded-2xl border border-base-300 bg-base-100 p-5 transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg sm:w-[340px]'
            >
              <div className='mb-4 flex items-start justify-between gap-3'>
                <span className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${accentClass}`}>
                  {item.type || categoryName}
                </span>
                {item.featured && (
                  <span className='rounded-full bg-[#C49A50]/15 px-2.5 py-1 text-[10px] font-semibold text-[#876326]'>
                    Destaque
                  </span>
                )}
              </div>

              <h3 className='text-base font-bold text-base-content'>
                {item.title}
              </h3>

              {item.institution && (
                <p className='mt-1 text-xs font-medium text-secondary'>
                  {item.institution}
                </p>
              )}

              <p className='mt-3 flex-1 text-sm leading-6 text-base-content/65'>
                {item.description}
              </p>

              {(item.location || item.neighborhood || item.address) && (
                <p className='mt-4 flex items-start gap-1.5 text-xs text-base-content/50'>
                  <MapPin size={13} className='mt-0.5 shrink-0' />
                  {item.location || item.neighborhood || item.address}
                </p>
              )}

              {href && isSafeExternalUrl(href) ? (
                <ExternalAction href={href}>
                  {item.applicationUrl
                    ? 'Consultar e se inscrever'
                    : item.scheduleUrl
                      ? 'Consultar informações'
                      : 'Acessar plataforma'}
                </ExternalAction>
              ) : (
                <div className='mt-5 border-t border-base-300 pt-4 text-xs text-base-content/45'>
                  Consulte as informações cadastradas.
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}

function SourceCard({ item }: { item: GuideItem }) {
  const href = getItemHref(item)

  return (
    <article className='flex min-w-0 flex-col rounded-2xl border border-base-300 bg-base-100 p-5 transition hover:border-secondary/40 hover:shadow-md'>
      <div className='flex items-center justify-between gap-3'>
        <span className='rounded-full bg-secondary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-secondary'>
          {item.sourceType || 'Canal de informação'}
        </span>
        <Newspaper size={19} className='text-secondary/70' />
      </div>

      <h3 className='mt-4 font-bold text-base-content'>{item.title}</h3>
      <p className='mt-2 flex-1 text-sm leading-6 text-base-content/65'>
        {item.description}
      </p>

      {item.coverage && (
        <p className='mt-4 text-xs text-base-content/50'>
          Cobertura: {item.coverage}
        </p>
      )}

      {href && isSafeExternalUrl(href) && (
        <a
          href={href}
          target='_blank'
          rel='noopener noreferrer'
          className='mt-5 inline-flex items-center gap-2 border-t border-base-300 pt-4 text-sm font-semibold text-secondary'
        >
          Acompanhar publicações
          <ExternalLink size={15} />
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
          categories: Array.isArray(payload.categories) ? payload.categories : [],
          services: Array.isArray(payload.services) ? payload.services : [],
          transport: Array.isArray(payload.transport) ? payload.transport : [],
          sources: Array.isArray(payload.sources) ? payload.sources : [],
          alerts: Array.isArray(payload.alerts) ? payload.alerts : []
        })
      } catch {
        if (active) setLoadError(true)
      } finally {
        if (active) setLoading(false)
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

  const services = useMemo(() => {
    const term = normalizeText(search.trim())

    return (data.services ?? []).filter(item => {
      const matchesCategory =
        activeCategory === 'todos' ||
        getCategorySlug(item) === activeCategory

      const searchable = normalizeText(
        [
          item.title,
          item.description,
          item.institution,
          item.type,
          item.location,
          item.neighborhood,
          item.address
        ]
          .filter(Boolean)
          .join(' ')
      )

      return matchesCategory && (!term || searchable.includes(term))
    })
  }, [data.services, search, activeCategory])

  const employmentItems = services.filter(
    item => getCategorySlug(item) === 'emprego'
  )

  const courseItems = services.filter(
    item => getCategorySlug(item) === 'cursos'
  )

  const utilityItems = services.filter(
    item => getCategorySlug(item) === 'utilidades'
  )

  const healthItems = services.filter(
    item => getCategorySlug(item) === 'saude'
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
      [...(data.sources ?? [])].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0)
      ),
    [data.sources]
  )

  const activeAlerts = useMemo(() => {
    const now = Date.now()

    return (data.alerts ?? []).filter(item => {
      const start = item.startsAt ? new Date(item.startsAt).getTime() : 0
      const end = item.endsAt ? new Date(item.endsAt).getTime() : Infinity

      return (!start || start <= now) && end >= now
    })
  }, [data.alerts])

  const filteredServices = services.filter(item => {
    if (activeCategory === 'todos') return true
    return getCategorySlug(item) === activeCategory
  })

  function selectCategory(slug: string) {
    setActiveCategory(slug)
    setSearch('')
    document
      .getElementById('guide-directory')
      ?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <main className='min-h-screen overflow-hidden bg-base-100'>
      <section className='relative isolate overflow-hidden bg-[#102E29] text-white'>
        <div className='pointer-events-none absolute -right-32 -top-40 size-[480px] rounded-full border border-white/10' />
        <div className='pointer-events-none absolute -right-12 -top-20 size-[320px] rounded-full border border-white/10' />
        <div className='pointer-events-none absolute -bottom-40 left-[15%] size-[400px] rounded-full bg-[#C49A50]/10 blur-3xl' />

        <div className='relative mx-auto max-w-7xl px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20 lg:px-10'>
          <div className='max-w-3xl'>
            <div className='mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D8B879]'>
              <MapPin size={13} />
              São Francisco do Conde e região
            </div>

            <h1 className='max-w-3xl font-display text-4xl leading-[1.08] sm:text-5xl lg:text-6xl'>
              O que você precisa encontrar na cidade?
            </h1>

            <p className='mt-5 max-w-2xl text-sm leading-7 text-white/70 sm:text-base'>
              Oportunidades, cursos, serviços, transporte e informação para
              facilitar o dia a dia em São Francisco do Conde e na Bahia.
            </p>

            <div className='mt-9 max-w-2xl'>
              <label
                htmlFor='guide-search'
                className='mb-2 block text-xs font-semibold uppercase tracking-wider text-white/65'
              >
                O que você está procurando?
              </label>

              <div className='flex min-h-[62px] items-center gap-3 rounded-2xl bg-white p-2 pl-4 text-[#292A26] shadow-xl shadow-black/10'>
                <Search size={21} className='shrink-0 text-[#173F38]/60' />
                <input
                  id='guide-search'
                  type='search'
                  value={search}
                  onChange={event => {
                    setSearch(event.target.value)
                    setActiveCategory('todos')
                  }}
                  placeholder='Ex.: emprego, curso, ônibus, atendimento...'
                  className='min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#292A26]/40'
                />
                <button
                  type='button'
                  onClick={() => {
                    setSearch('')
                    setActiveCategory('todos')
                  }}
                  className='btn btn-sm border-0 bg-[#173F38] px-4 text-white hover:bg-[#244A40]'
                >
                  Limpar
                </button>
              </div>

              <p className='mt-3 text-xs text-white/50'>
                Pesquise por serviço, empresa, curso, assunto ou localidade.
              </p>
            </div>
          </div>

          <div className='mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4'>
            {QUICK_CATEGORIES.map(item => {
              const Icon = item.icon

              return (
                <button
                  key={item.slug}
                  type='button'
                  onClick={() => selectCategory(item.slug)}
                  className='group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.055] p-4 text-left transition hover:border-[#D8B879]/50 hover:bg-white/10'
                >
                  <Icon size={20} className='shrink-0 text-[#D8B879]' />
                  <span className='text-sm font-semibold'>{item.label}</span>
                  <ArrowUpRight
                    size={15}
                    className='ml-auto text-white/40 transition group-hover:text-white'
                  />
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {activeAlerts.length > 0 && (
        <section className='border-b border-amber-300/50 bg-amber-50 text-amber-950'>
          <div className='mx-auto max-w-7xl space-y-2 px-5 py-4 sm:px-8 lg:px-10'>
            {activeAlerts.map(alert => (
              <div key={alert.id} className='flex items-start gap-3'>
                <span className='mt-0.5 rounded-lg bg-amber-200 p-2'>
                  <CircleHelp size={17} />
                </span>
                <div>
                  <p className='text-sm font-bold'>{alert.title}</p>
                  <p className='mt-1 text-sm leading-6'>{alert.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className='mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10'>
        <div className='mb-7 flex flex-wrap items-end justify-between gap-3'>
          <div>
            <p className='text-xs font-bold uppercase tracking-[0.18em] text-secondary'>
              Navegue por assunto
            </p>
            <h2 className='mt-2 font-display text-3xl text-primary sm:text-4xl'>
              Encontre o caminho
            </h2>
          </div>
          <span className='text-xs text-base-content/50'>
            {categories.length} categorias
          </span>
        </div>

        {loading ? (
          <div className='flex justify-center py-10'>
            <LoaderCircle className='animate-spin text-primary' size={28} />
          </div>
        ) : (
          <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6'>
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
                    setActiveCategory(selected ? 'todos' : category.slug)
                  }
                  className={`group rounded-2xl border p-4 text-left transition ${
                    selected
                      ? 'border-primary bg-primary text-primary-content shadow-md'
                      : 'border-base-300 bg-base-100 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm'
                  }`}
                >
                  <span
                    className={`mb-5 flex size-10 items-center justify-center rounded-xl ${
                      selected
                        ? 'bg-white/15 text-white'
                        : 'bg-primary/10 text-primary'
                    }`}
                  >
                    <Icon size={20} />
                  </span>
                  <span className='block text-sm font-semibold'>
                    {category.title}
                  </span>
                  <span
                    className={`mt-1 block text-[11px] leading-5 ${
                      selected
                        ? 'text-white/70'
                        : 'text-base-content/55'
                    }`}
                  >
                    {category.description}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      <section
        id='guide-directory'
        className='scroll-mt-8 border-y border-base-300 bg-base-200/50'
      >
        <div className='mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10'>
          <div className='mb-6 flex flex-wrap items-end justify-between gap-4'>
            <div>
              <p className='text-xs font-bold uppercase tracking-[0.18em] text-secondary'>
                Diretório de informações
              </p>
              <h2 className='mt-2 font-display text-3xl text-primary'>
                {activeCategory === 'todos'
                  ? 'Serviços e informações'
                  : categories.find(item => item.slug === activeCategory)?.title}
              </h2>
              <p className='mt-2 text-sm text-base-content/60'>
                {filteredServices.length} registros encontrados.
              </p>
            </div>

            <button
              type='button'
              onClick={() => {
                setActiveCategory('todos')
                setSearch('')
              }}
              className='btn btn-ghost btn-sm gap-2'
            >
              Ver tudo
              <ArrowRight size={15} />
            </button>
          </div>

          {filteredServices.length > 0 ? (
            <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
              {filteredServices.map(item => {
                const href = getItemHref(item)

                return (
                  <article
                    key={item.id}
                    className='group flex h-full flex-col rounded-2xl border border-base-300 bg-base-100 p-5 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md'
                  >
                    <div className='mb-4 flex items-start justify-between gap-3'>
                      <span className='rounded-lg bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary'>
                        {item.type || 'Informação'}
                      </span>
                      {item.featured && (
                        <span className='rounded-full bg-[#C49A50]/15 px-2.5 py-1 text-[10px] font-semibold text-[#876326]'>
                          Em destaque
                        </span>
                      )}
                    </div>
                    <h3 className='font-semibold text-base-content'>{item.title}</h3>
                    <p className='mt-2 flex-1 text-sm leading-6 text-base-content/65'>
                      {item.description}
                    </p>
                    {item.institution && (
                      <p className='mt-3 text-xs font-medium text-secondary'>
                        {item.institution}
                      </p>
                    )}
                    {item.phone && (
                      <a
                        href={`tel:${item.phone.replace(/[^\d+]/g, '')}`}
                        className='mt-3 text-sm font-semibold text-primary'
                      >
                        {item.phone}
                      </a>
                    )}
                    <ExternalAction href={href}>
                      Acessar serviço
                    </ExternalAction>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className='rounded-2xl border border-dashed border-base-300 bg-base-100 px-6 py-12 text-center'>
              <CircleHelp size={28} className='mx-auto text-base-content/35' />
              <h3 className='mt-3 font-semibold'>
                Nenhum resultado encontrado
              </h3>
              <p className='mt-1 text-sm text-base-content/55'>
                Tente outro termo ou escolha uma categoria diferente.
              </p>
            </div>
          )}
        </div>
      </section>

      <div className='mx-auto max-w-7xl divide-y divide-base-300 px-5 sm:px-8 lg:px-10'>
        {activeCategory === 'todos' || activeCategory === 'emprego' ? (
          <HorizontalCarousel
            title='Oportunidades de trabalho'
            subtitle='Emprego e renda'
            items={employmentItems}
            categoryName='Emprego'
            accent='green'
          />
        ) : null}

        {activeCategory === 'todos' || activeCategory === 'cursos' ? (
          <div className='relative'>
            <div className='pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-gradient-to-l from-[#C49A50]/[0.07] to-transparent lg:block' />
            <HorizontalCarousel
              title='Aprenda e se qualifique'
              subtitle='Cursos e formação'
              items={courseItems}
              categoryName='Curso'
              accent='gold'
            />
          </div>
        ) : null}

        {activeCategory === 'todos' || activeCategory === 'transporte' ? (
          <HorizontalCarousel
            title='Mobilidade regional'
            subtitle='Transporte'
            items={transportItems}
            categoryName='Transporte'
            accent='blue'
          />
        ) : null}

        {activeCategory === 'todos' || activeCategory === 'utilidades' ? (
          <HorizontalCarousel
            title='Serviços essenciais'
            subtitle='Utilidades'
            items={utilityItems}
            categoryName='Serviço'
            accent='green'
          />
        ) : null}

        {activeCategory === 'todos' || activeCategory === 'saude' ? (
          <HorizontalCarousel
            title='Saúde e atendimento'
            subtitle='Saúde'
            items={healthItems}
            categoryName='Saúde'
            accent='blue'
          />
        ) : null}
      </div>

      {sourceItems.length > 0 &&
        (activeCategory === 'todos' || activeCategory === 'noticias') && (
          <section className='relative overflow-hidden bg-[#102E29] text-white'>
            <div className='pointer-events-none absolute -right-20 -top-24 size-80 rounded-full border border-white/10' />
            <div className='relative mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10'>
              <div className='mb-8 max-w-2xl'>
                <p className='text-xs font-bold uppercase tracking-[0.2em] text-[#D8B879]'>
                  Informação local e regional
                </p>
                <h2 className='mt-3 font-display text-3xl sm:text-4xl'>
                  Acompanhe o que acontece
                </h2>
                <p className='mt-3 text-sm leading-7 text-white/65'>
                  Canais de notícias e veículos que ajudam a acompanhar São
                  Francisco do Conde, o Recôncavo e a Bahia.
                </p>
              </div>

              <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                {sourceItems.map(item => (
                  <SourceCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          </section>
        )}

      <section className='border-y border-base-300 bg-base-200/50'>
        <div className='mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10'>
          <div className='mb-7 max-w-2xl'>
            <p className='text-xs font-bold uppercase tracking-[0.18em] text-secondary'>
              Tenha sempre à mão
            </p>
            <h2 className='mt-2 font-display text-3xl text-primary'>
              Telefones de emergência
            </h2>
            <p className='mt-2 text-sm text-base-content/60'>
              Em situações de emergência, utilize os canais apropriados.
            </p>
          </div>

          <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
            {EMERGENCY_CONTACTS.map(contact => {
              const Icon = contact.icon

              return (
                <a
                  key={contact.number}
                  href={`tel:${contact.number}`}
                  className='rounded-2xl border border-base-300 bg-base-100 p-4 transition hover:border-primary/30 hover:shadow-sm sm:p-5'
                >
                  <span className='flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary'>
                    <Icon size={20} />
                  </span>
                  <h3 className='mt-4 text-sm font-semibold'>{contact.title}</h3>
                  <p className='mt-1 min-h-10 text-xs leading-5 text-base-content/55'>
                    {contact.description}
                  </p>
                  <span className='mt-3 flex items-center gap-2 text-xl font-bold tracking-tight text-primary'>
                    <Phone size={16} />
                    {contact.number}
                  </span>
                </a>
              )
            })}
          </div>
        </div>
      </section>

      <section className='mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10'>
        <div className='relative overflow-hidden rounded-3xl bg-[#173F38] p-7 text-white sm:p-9'>
          <div className='pointer-events-none absolute -bottom-20 -right-16 size-64 rounded-full border border-white/10' />
          <div className='relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center'>
            <div className='max-w-2xl'>
              <span className='inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D8B879]'>
                <BriefcaseBusiness size={15} />
                Oportunidades na região
              </span>
              <h2 className='mt-4 font-display text-3xl leading-tight sm:text-4xl'>
                Trabalho, formação e novos caminhos.
              </h2>
              <p className='mt-4 text-sm leading-7 text-white/70'>
                Acompanhe oportunidades de trabalho e capacitação em São
                Francisco do Conde, no Recôncavo e em toda a Bahia.
              </p>
            </div>
            <button
              type='button'
              onClick={() => selectCategory('emprego')}
              className='btn shrink-0 border-0 bg-white text-[#173F38] hover:bg-[#D8B879]'
            >
              Ver oportunidades
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </section>

      <section className='mx-auto max-w-7xl px-5 pb-12 sm:px-8 lg:px-10'>
        <div className='rounded-2xl border border-base-300 bg-base-200/60 p-5 sm:p-6'>
          <div className='flex items-start gap-3'>
            <ShieldCheck size={20} className='mt-0.5 shrink-0 text-primary' />
            <div>
              <h2 className='text-sm font-semibold text-base-content'>
                Sobre este Guia
              </h2>
              <p className='mt-2 text-xs leading-6 text-base-content/60'>
                O Guia do Morador é uma iniciativa independente do portal SFC
                — A Joia do Recôncavo. Não representa a Prefeitura, a Câmara
                ou qualquer órgão citado. Os serviços, horários e atendimentos
                são de responsabilidade das instituições indicadas. Antes de
                se deslocar ou tomar decisões, confirme as informações nos
                canais responsáveis.
              </p>
              {loadError && (
                <p className='mt-3 text-xs font-medium text-error'>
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