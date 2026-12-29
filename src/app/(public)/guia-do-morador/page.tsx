
'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  BusFront,
  ChevronRight,
  CircleHelp,
  GraduationCap,
  HeartPulse,
  MapPin,
  Newspaper,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Siren,
  Wrench,
  Zap
} from 'lucide-react'

type GuideCategory = {
  id: string
  name: string
  description: string
  icon: typeof BriefcaseBusiness
}

type GuideLink = {
  id: string
  title: string
  description: string
  category: string
  href: string
  label: string
  location?: string
  featured?: boolean
}

const CATEGORIES: GuideCategory[] = [
  {
    id: 'emprego',
    name: 'Emprego e renda',
    description: 'Vagas, oportunidades e trabalho',
    icon: BriefcaseBusiness
  },
  {
    id: 'cursos',
    name: 'Cursos',
    description: 'Qualificação e capacitação',
    icon: GraduationCap
  },
  {
    id: 'saude',
    name: 'Saúde',
    description: 'Atendimento e serviços',
    icon: HeartPulse
  },
  {
    id: 'transporte',
    name: 'Transporte',
    description: 'Linhas e deslocamentos',
    icon: BusFront
  },
  {
    id: 'utilidades',
    name: 'Utilidades',
    description: 'Água, energia e serviços',
    icon: Wrench
  },
  {
    id: 'noticias',
    name: 'Notícias',
    description: 'Informação local e regional',
    icon: Newspaper
  }
]

const GUIDE_LINKS: GuideLink[] = [
  {
    id: 'sinebahia',
    title: 'SineBahia — vagas de emprego',
    description:
      'Consulte oportunidades de trabalho, orientações e serviços de intermediação de mão de obra.',
    category: 'emprego',
    href: 'https://www.ba.gov.br/trabalho',
    label: 'Consultar oportunidades',
    location: 'Bahia',
    featured: true
  },
  {
    id: 'acelen',
    title: 'Acelen — oportunidades profissionais',
    description:
      'Acesse a área de carreiras da empresa responsável pela Refinaria de Mataripe.',
    category: 'emprego',
    href: 'https://www.acelen.com.br/',
    label: 'Acessar site da empresa',
    location: 'Mataripe · São Francisco do Conde',
    featured: true
  },
  {
    id: 'braskem',
    title: 'Braskem — trabalhe conosco',
    description:
      'Consulte a página de carreiras e oportunidades da empresa com operações no Polo Industrial de Camaçari.',
    category: 'emprego',
    href: 'https://www.braskem.com.br/',
    label: 'Acessar carreiras',
    location: 'Camaçari'
  },
  {
    id: 'siga',
    title: 'SIGA Atlântico',
    description:
      'Consulte informações sobre transporte, horários, previsão de chegada e serviços de cartão.',
    category: 'transporte',
    href: 'https://sigatransporte.com.br/',
    label: 'Consultar transporte',
    location: 'São Francisco do Conde'
  },
  {
    id: 'atlantico',
    title: 'Atlântico Transportes',
    description:
      'Consulte informações institucionais e operações de transporte da empresa.',
    category: 'transporte',
    href: 'https://atlanticotransportes.com.br/operacoes/',
    label: 'Ver operações',
    location: 'São Francisco do Conde e região'
  },
  {
    id: 'embasa',
    title: 'Embasa — atendimento',
    description:
      'Acesse os canais de atendimento para assuntos relacionados ao abastecimento de água e esgotamento sanitário.',
    category: 'utilidades',
    href: 'https://www.embasa.ba.gov.br/',
    label: 'Acessar atendimento',
    location: 'Bahia'
  },
  {
    id: 'coelba',
    title: 'Neoenergia Coelba',
    description:
      'Atendimento para energia elétrica, falta de energia e serviços da distribuidora.',
    category: 'utilidades',
    href: 'https://www.neoenergia.com/web/bahia',
    label: 'Acessar atendimento',
    location: 'Bahia'
  },
  {
    id: 'prefeitura',
    title: 'Serviços de São Francisco do Conde',
    description:
      'Consulte os canais municipais para informações sobre serviços, programas e atendimentos.',
    category: 'utilidades',
    href: 'https://novo.saofranciscodoconde.ba.gov.br/',
    label: 'Consultar serviços',
    location: 'São Francisco do Conde'
  },
  {
    id: 'sfcreporter',
    title: 'SFC Repórter',
    description:
      'Acompanhe notícias, acontecimentos e informações locais.',
    category: 'noticias',
    href: 'https://www.instagram.com/sfcreporterbahia/',
    label: 'Acompanhar notícias',
    location: 'São Francisco do Conde'
  }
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

export default function GuiaDoMoradorPage() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('todos')

  const filteredLinks = useMemo(() => {
    const term = normalizeText(search.trim())

    return GUIDE_LINKS.filter(item => {
      const matchesCategory =
        activeCategory === 'todos' || item.category === activeCategory

      const searchable = normalizeText(
        `${item.title} ${item.description} ${item.location || ''}`
      )

      return matchesCategory && (!term || searchable.includes(term))
    })
  }, [search, activeCategory])

  const featuredLinks = GUIDE_LINKS.filter(item => item.featured)

  return (
    <main className="min-h-screen bg-base-100">
      <section className="relative isolate overflow-hidden bg-[#102E29] text-white">
        <div className="pointer-events-none absolute -right-32 -top-40 size-[480px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-12 -top-20 size-[320px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-40 left-[15%] size-[400px] rounded-full bg-[#C49A50]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20 lg:px-10">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D8B879]">
              <MapPin size={13} />
              São Francisco do Conde e região
            </div>

            <h1 className="max-w-3xl font-display text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
              O que você precisa encontrar na cidade?
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
              Um espaço para encontrar oportunidades, serviços, transporte,
              contatos e informações úteis de São Francisco do Conde e da
              região industrial da Bahia.
            </p>

            <div className="mt-9 max-w-2xl">
              <label
                htmlFor="guide-search"
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/65"
              >
                O que você está procurando?
              </label>

              <div className="flex min-h-[62px] items-center gap-3 rounded-2xl bg-white p-2 pl-4 text-[#292A26] shadow-xl shadow-black/10">
                <Search size={21} className="shrink-0 text-[#173F38]/60" />

                <input
                  id="guide-search"
                  type="search"
                  value={search}
                  onChange={event => {
                    setSearch(event.target.value)
                    setActiveCategory('todos')
                  }}
                  placeholder="Ex.: emprego, ônibus, atendimento..."
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#292A26]/40"
                />

                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setActiveCategory('todos')
                  }}
                  className="btn btn-sm border-0 bg-[#173F38] px-4 text-white hover:bg-[#244A40]"
                >
                  Limpar
                </button>
              </div>

              <p className="mt-3 text-xs text-white/50">
                Pesquise por serviço, empresa, assunto ou localidade.
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Emprego', icon: BriefcaseBusiness, category: 'emprego' },
              { label: 'Cursos', icon: GraduationCap, category: 'cursos' },
              { label: 'Transporte', icon: BusFront, category: 'transporte' },
              { label: 'Serviços', icon: Wrench, category: 'utilidades' }
            ].map(item => {
              const Icon = item.icon

              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => {
                    setActiveCategory(item.category)
                    setSearch('')
                    document
                      .getElementById('guide-directory')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.055] p-4 text-left transition hover:border-[#D8B879]/50 hover:bg-white/10"
                >
                  <Icon
                    size={20}
                    className="shrink-0 text-[#D8B879]"
                  />
                  <span className="text-sm font-semibold">{item.label}</span>
                  <ArrowUpRight
                    size={15}
                    className="ml-auto text-white/40 transition group-hover:text-white"
                  />
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">
              Navegue por assunto
            </p>
            <h2 className="mt-2 font-display text-3xl text-primary">
              O que você procura?
            </h2>
          </div>

          <span className="text-xs text-base-content/50">
            Encontre por categoria
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map(category => {
            const Icon = category.icon
            const selected = activeCategory === category.id

            return (
              <button
                key={category.id}
                type="button"
                onClick={() =>
                  setActiveCategory(selected ? 'todos' : category.id)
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

                <span className="block text-sm font-semibold">
                  {category.name}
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
      </section>

      <section
        id="guide-directory"
        className="scroll-mt-8 border-y border-base-300 bg-base-200/50"
      >
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">
                Diretório de informações
              </p>

              <h2 className="mt-2 font-display text-3xl text-primary">
                {activeCategory === 'todos'
                  ? 'Serviços e informações'
                  : CATEGORIES.find(
                      category => category.id === activeCategory
                    )?.name}
              </h2>

              <p className="mt-2 text-sm text-base-content/60">
                Consulte os canais e páginas de atendimento disponíveis.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveCategory('todos')
                setSearch('')
              }}
              className="btn btn-ghost btn-sm gap-2"
            >
              Ver tudo
              <ArrowRight size={15} />
            </button>
          </div>

          {filteredLinks.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredLinks.map(item => (
                <article
                  key={item.id}
                  className="group flex h-full flex-col rounded-2xl border border-base-300 bg-base-100 p-5 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                      {CATEGORIES.find(
                        category => category.id === item.category
                      )?.name || 'Informação'}
                    </span>

                    {item.featured && (
                      <span className="rounded-full bg-[#C49A50]/15 px-2.5 py-1 text-[10px] font-semibold text-[#876326]">
                        Em destaque
                      </span>
                    )}
                  </div>

                  <h3 className="font-semibold text-base-content">
                    {item.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-6 text-base-content/65">
                    {item.description}
                  </p>

                  {item.location && (
                    <p className="mt-4 flex items-center gap-1.5 text-xs text-base-content/50">
                      <MapPin size={13} />
                      {item.location}
                    </p>
                  )}

                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center justify-between border-t border-base-300 pt-4 text-sm font-semibold text-primary"
                  >
                    {item.label}
                    <ArrowUpRight
                      size={17}
                      className="transition group-hover:translate-x-0.5"
                    />
                  </a>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-base-300 bg-base-100 px-6 py-12 text-center">
              <CircleHelp
                size={28}
                className="mx-auto text-base-content/35"
              />
              <h3 className="mt-3 font-semibold">
                Nenhum resultado encontrado
              </h3>
              <p className="mt-1 text-sm text-base-content/55">
                Tente pesquisar com outro termo ou escolha outra categoria.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative overflow-hidden rounded-3xl bg-[#173F38] p-7 text-white sm:p-9">
            <div className="pointer-events-none absolute -bottom-20 -right-16 size-64 rounded-full border border-white/10" />

            <div className="relative">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D8B879]">
                <BriefcaseBusiness size={15} />
                Oportunidades na região
              </span>

              <h2 className="mt-4 max-w-lg font-display text-3xl leading-tight sm:text-4xl">
                Trabalho, indústria e qualificação profissional.
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-white/70">
                Acompanhe oportunidades relacionadas a São Francisco do Conde,
                Refinaria de Mataripe, Polo Industrial de Camaçari e demais
                áreas industriais da Bahia.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                {featuredLinks.map(item => (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#173F38] transition hover:bg-[#D8B879]"
                  >
                    {item.id === 'acelen' ? 'Acelen' : 'SineBahia'}
                    <ArrowUpRight size={14} />
                  </a>
                ))}
              </div>

              <p className="mt-5 text-[11px] leading-5 text-white/50">
                As oportunidades e os processos seletivos são divulgados e
                administrados pelas respectivas empresas e instituições.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-base-300 bg-base-200/60 p-7 sm:p-9">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-secondary">
              <BusFront size={15} />
              Mobilidade regional
            </span>

            <h2 className="mt-4 font-display text-3xl text-primary">
              Precisa se deslocar?
            </h2>

            <p className="mt-3 text-sm leading-7 text-base-content/65">
              Consulte os canais das empresas responsáveis pelo transporte e
              verifique informações atualizadas antes de sair.
            </p>

            <div className="mt-6 space-y-3">
              <a
                href="https://sigatransporte.com.br/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-base-300 bg-base-100 p-4 transition hover:border-primary/30"
              >
                <span>
                  <span className="block text-sm font-semibold">
                    SIGA Atlântico
                  </span>
                  <span className="mt-1 block text-xs text-base-content/55">
                    Consulta de transporte e cartões
                  </span>
                </span>
                <ArrowUpRight size={17} className="text-primary" />
              </a>

              <a
                href="https://atlanticotransportes.com.br/operacoes/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-base-300 bg-base-100 p-4 transition hover:border-primary/30"
              >
                <span>
                  <span className="block text-sm font-semibold">
                    Atlântico Transportes
                  </span>
                  <span className="mt-1 block text-xs text-base-content/55">
                    Informações sobre operações
                  </span>
                </span>
                <ArrowUpRight size={17} className="text-primary" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-base-300 bg-base-200/50">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">
              Tenha sempre à mão
            </p>
            <h2 className="mt-2 font-display text-3xl text-primary">
              Telefones de emergência
            </h2>
            <p className="mt-2 text-sm text-base-content/60">
              Em situações de emergência, utilize os canais apropriados.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {EMERGENCY_CONTACTS.map(contact => {
              const Icon = contact.icon

              return (
                <a
                  key={contact.number}
                  href={`tel:${contact.number}`}
                  className="rounded-2xl border border-base-300 bg-base-100 p-4 transition hover:border-primary/30 hover:shadow-sm sm:p-5"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon size={20} />
                  </span>

                  <h3 className="mt-4 text-sm font-semibold">
                    {contact.title}
                  </h3>

                  <p className="mt-1 min-h-10 text-xs leading-5 text-base-content/55">
                    {contact.description}
                  </p>

                  <span className="mt-3 flex items-center gap-2 text-xl font-bold tracking-tight text-primary">
                    <Phone size={16} />
                    {contact.number}
                  </span>
                </a>
              )
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-base-300 bg-base-100 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Newspaper size={23} />
            </span>

            <div>
              <h2 className="font-display text-2xl text-primary">
                Informação também é cidadania.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-base-content/60">
                Acompanhe notícias e acontecimentos da cidade e da região por
                meio de canais de informação.
              </p>
            </div>
          </div>

          <a
            href="https://www.instagram.com/sfcreporterbahia/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-primary shrink-0 gap-2"
          >
            Acompanhar SFC Repórter
            <ArrowUpRight size={16} />
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-8 lg:px-10">
        <div className="rounded-2xl border border-base-300 bg-base-200/60 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={20}
              className="mt-0.5 shrink-0 text-primary"
            />

            <div>
              <h2 className="text-sm font-semibold text-base-content">
                Sobre este Guia
              </h2>

              <p className="mt-2 text-xs leading-6 text-base-content/60">
                O Guia do Morador é uma iniciativa independente do portal SFC
                — A Joia do Recôncavo. Não representa a Prefeitura, a Câmara
                ou qualquer órgão citado. Os serviços, horários e atendimentos
                são de responsabilidade das instituições indicadas. Antes de
                se deslocar ou tomar decisões, confirme as informações nos
                canais responsáveis.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
