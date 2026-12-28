'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BusFront,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  ExternalLink,
  FileText,
  HeartPulse,
  Landmark,
  MapPin,
  Menu,
  Newspaper,
  Phone,
  Search,
  ShieldCheck,
  Smartphone,
  TrainFront,
  Users,
  Waves,
  Zap,
  Droplets,
  GraduationCap,
  HandHeart,
  Building2,
  Scale,
  Info,
  Clock3,
  Globe2,
  MessageCircle,
  X
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'

type CategoryId =
  | 'todos'
  | 'transporte'
  | 'saude'
  | 'assistencia'
  | 'educacao'
  | 'servicos'
  | 'cidadania'
  | 'seguranca'

type InformationStatus = 'confirmed' | 'external' | 'pending'

interface GuideItem {
  id: string
  title: string
  description: string
  category: Exclude<CategoryId, 'todos'>
  responsible: string
  status: InformationStatus
  href?: string
  phone?: string
  whatsapp?: string
  address?: string
  keywords?: string[]
  featured?: boolean
}

interface QuickLink {
  title: string
  description: string
  href: string
  icon: LucideIcon
  external?: boolean
}

interface NewsSource {
  name: string
  description: string
  href: string
  type: 'site' | 'instagram'
}

const OFFICIAL_LINKS: QuickLink[] = [
  {
    title: 'Prefeitura',
    description: 'Serviços, notícias, programas e atendimentos municipais.',
    href: 'https://novo.saofranciscodoconde.ba.gov.br/',
    icon: Landmark,
    external: true
  },
  {
    title: 'Câmara Municipal',
    description: 'Leis, sessões, transparência e participação cidadã.',
    href: 'https://www.cmsfc.ba.gov.br/',
    icon: Scale,
    external: true
  },
  {
    title: 'Saúde municipal',
    description: 'Unidades de saúde, vacinação e informações da rede.',
    href: 'https://novo.saofranciscodoconde.ba.gov.br/',
    icon: HeartPulse,
    external: true
  },
  {
    title: 'Serviços e documentos',
    description: 'Acesse serviços e orientações disponibilizados pelo município.',
    href: 'https://novo.saofranciscodoconde.ba.gov.br/',
    icon: FileText,
    external: true
  }
]

const CATEGORIES: {
  id: CategoryId
  label: string
  icon: LucideIcon
}[] = [
  { id: 'todos', label: 'Tudo', icon: Globe2 },
  { id: 'transporte', label: 'Transporte', icon: BusFront },
  { id: 'saude', label: 'Saúde', icon: HeartPulse },
  { id: 'assistencia', label: 'Assistência social', icon: HandHeart },
  { id: 'educacao', label: 'Educação', icon: GraduationCap },
  { id: 'servicos', label: 'Serviços essenciais', icon: Zap },
  { id: 'cidadania', label: 'Cidadania', icon: Landmark },
  { id: 'seguranca', label: 'Segurança', icon: ShieldCheck }
]

const GUIDE_ITEMS: GuideItem[] = [
  {
    id: 'transporte-atlantico',
    title: 'Ônibus municipais — Atlântico',
    description:
      'A empresa informa que opera seis linhas urbanas em São Francisco do Conde. Consulte a operadora ou o sistema SIGA para verificar itinerários, horários e atualizações.',
    category: 'transporte',
    responsible: 'Atlântico Transportes',
    status: 'external',
    href: 'https://atlanticotransportes.com.br/operacoes/',
    keywords: [
      'ônibus',
      'bairros',
      'distritos',
      'linha urbana',
      'municipal',
      'siga'
    ],
    featured: true
  },
  {
    id: 'siga-transporte',
    title: 'Consulta de ônibus — SIGA',
    description:
      'Plataforma de consulta de horários, rotas e previsão de chegada. Confira a disponibilidade das informações para sua linha.',
    category: 'transporte',
    responsible: 'SIGA Transporte',
    status: 'external',
    href: 'https://sigatransporte.com.br/',
    phone: '(71) 99673-7934',
    keywords: [
      'aplicativo',
      'cartão',
      'passagem',
      'horário',
      'rota',
      'ônibus'
    ],
    featured: true
  },
  {
    id: 'atlantico-atendimento',
    title: 'Atendimento da Atlântico',
    description:
      'Canal da empresa para dúvidas sobre linhas municipais, operação, cartões e atendimento ao passageiro.',
    category: 'transporte',
    responsible: 'Atlântico Transportes',
    status: 'external',
    href: 'https://atlanticotransportes.com.br/operacoes/',
    phone: '(71) 99673-7934',
    whatsapp: '5571996737934',
    address: 'Guichê SIGA — Rodoviária, Rua José Joaquim Bulcão, nº 59.',
    keywords: ['cartão', 'passagem', 'estudante', 'atendimento']
  },
  {
    id: 'linha-801',
    title: 'Linha 801 — São Francisco do Conde / Águas Claras',
    description:
      'Linha metropolitana com percurso via Candeias. A operação foi transferida para a empresa Avanço. Consulte a operadora para confirmar horários e condições atuais.',
    category: 'transporte',
    responsible: 'Avanço',
    status: 'external',
    href: 'https://www.agerba.ba.gov.br/',
    keywords: [
      'candeias',
      'águas claras',
      'terminal',
      'metropolitano',
      'salvador'
    ]
  },
  {
    id: 'linha-836',
    title: 'Linha 836 — Camaçari / São Francisco do Conde',
    description:
      'Serviço intermunicipal via BA-093. Consulte a operadora para informações atualizadas de horários, pontos e operação.',
    category: 'transporte',
    responsible: 'Avanço',
    status: 'external',
    href: 'https://www.agerba.ba.gov.br/',
    keywords: ['camaçari', 'ba-093', 'intermunicipal']
  },
  {
    id: 'transporte-universitario',
    title: 'Transporte universitário',
    description:
      'Informações sobre transporte estudantil, rotas e comunicados devem ser confirmadas diretamente com a Prefeitura.',
    category: 'transporte',
    responsible: 'Prefeitura de São Francisco do Conde',
    status: 'external',
    href: 'https://novo.saofranciscodoconde.ba.gov.br/',
    keywords: ['universidade', 'faculdade', 'estudante', 'ônibus universitário']
  },
  {
    id: 'samu',
    title: 'SAMU — Atendimento de urgência',
    description:
      'Serviço de atendimento móvel de urgência. Em situações de urgência ou emergência médica, ligue 192.',
    category: 'saude',
    responsible: 'Serviço de Atendimento Móvel de Urgência',
    status: 'confirmed',
    phone: '192',
    keywords: ['ambulância', 'emergência', 'urgência', 'socorro'],
    featured: true
  },
  {
    id: 'saude-prefeitura',
    title: 'Rede municipal de saúde',
    description:
      'Consulte os canais oficiais para localizar unidades de saúde, obter orientações e verificar os serviços disponíveis.',
    category: 'saude',
    responsible: 'Prefeitura de São Francisco do Conde',
    status: 'external',
    href: 'https://novo.saofranciscodoconde.ba.gov.br/',
    keywords: [
      'posto',
      'hospital',
      'upa',
      'vacina',
      'consulta',
      'médico',
      'unidade de saúde'
    ]
  },
  {
    id: 'programas-sociais',
    title: 'Programas sociais',
    description:
      'Consulte informações oficiais sobre Bolsa Família, Pão na Mesa, Bolsa Aluguel e outros programas municipais.',
    category: 'assistencia',
    responsible: 'Prefeitura de São Francisco do Conde',
    status: 'external',
    href: 'https://novo.saofranciscodoconde.ba.gov.br/',
    keywords: [
      'benefício',
      'bolsa família',
      'pão na mesa',
      'aluguel',
      'cadastro',
      'assistência'
    ]
  },
  {
    id: 'educacao',
    title: 'Educação e matrícula',
    description:
      'Acesse os canais municipais para consultar matrícula, calendário escolar, unidades e orientações da rede de ensino.',
    category: 'educacao',
    responsible: 'Prefeitura de São Francisco do Conde',
    status: 'external',
    href: 'https://novo.saofranciscodoconde.ba.gov.br/',
    keywords: ['escola', 'matrícula', 'creche', 'aluno', 'ensino']
  },
  {
    id: 'bolsa-universitaria',
    title: 'Bolsa Universitária',
    description:
      'Consulte os comunicados oficiais sobre inscrições, documentação, critérios e acompanhamento do programa.',
    category: 'educacao',
    responsible: 'Prefeitura de São Francisco do Conde',
    status: 'external',
    href: 'https://novo.saofranciscodoconde.ba.gov.br/',
    keywords: ['universidade', 'faculdade', 'bolsa', 'estudante']
  },
  {
    id: 'coelba',
    title: 'Falta de energia — Neoenergia Coelba',
    description:
      'Consulte os canais oficiais para informar falta de energia, solicitar atendimento e acompanhar ocorrências.',
    category: 'servicos',
    responsible: 'Neoenergia Coelba',
    status: 'external',
    href: 'https://www.neoenergia.com/web/bahia',
    phone: '116',
    whatsapp: '557133706350',
    keywords: ['luz', 'energia', 'poste', 'apagão', 'conta de luz'],
    featured: true
  },
  {
    id: 'embasa',
    title: 'Água e abastecimento — Embasa',
    description:
      'Acesse os canais da Embasa para consultar abastecimento, informar vazamentos e solicitar atendimento.',
    category: 'servicos',
    responsible: 'Embasa',
    status: 'external',
    href: 'https://www.embasa.ba.gov.br/',
    keywords: ['água', 'vazamento', 'esgoto', 'conta', 'abastecimento'],
    featured: true
  },
  {
    id: 'prefeitura-servicos',
    title: 'Serviços da Prefeitura',
    description:
      'Portal municipal com informações sobre serviços, programas, atendimentos, documentos e comunicados.',
    category: 'cidadania',
    responsible: 'Prefeitura de São Francisco do Conde',
    status: 'external',
    href: 'https://novo.saofranciscodoconde.ba.gov.br/',
    keywords: ['protocolo', 'documento', 'serviço', 'secretaria']
  },
  {
    id: 'camara-ouvidoria',
    title: 'Ouvidoria da Câmara Municipal',
    description:
      'Canal institucional para manifestações, solicitações e participação do cidadão junto ao Poder Legislativo.',
    category: 'cidadania',
    responsible: 'Câmara Municipal de São Francisco do Conde',
    status: 'external',
    href: 'https://www.cmsfc.ba.gov.br/',
    phone: '(71) 3651-1404',
    address: 'Rua Barão do Rio Branco, nº 18.',
    keywords: ['reclamação', 'denúncia', 'ouvidoria', 'vereador']
  },
  {
    id: 'camara-esic',
    title: 'Acesso à informação — Câmara',
    description:
      'Consulte os canais de transparência, e-SIC, legislação, sessões e documentos do Legislativo municipal.',
    category: 'cidadania',
    responsible: 'Câmara Municipal de São Francisco do Conde',
    status: 'external',
    href: 'https://www.cmsfc.ba.gov.br/',
    keywords: ['esic', 'transparência', 'lei', 'diário oficial', 'sessão']
  },
  {
    id: 'policia-civil',
    title: '21ª Delegacia Territorial',
    description:
      'Unidade da Polícia Civil em São Francisco do Conde. Para emergências em andamento, utilize os canais de emergência adequados.',
    category: 'seguranca',
    responsible: 'Polícia Civil da Bahia',
    status: 'confirmed',
    phone: '(71) 3651-2081',
    address: 'São Francisco do Conde — Bahia.',
    href: 'https://www.ba.gov.br/policiacivil/',
    keywords: ['delegacia', 'boletim', 'ocorrência', 'polícia']
  }
]

const NEWS_SOURCES: NewsSource[] = [
  {
    name: 'SFC Repórter',
    description: 'Cobertura e informações locais nas redes sociais.',
    href: 'https://www.instagram.com/sfcreporterbahia/',
    type: 'instagram'
  },
  {
    name: 'Cajaíba Notícias',
    description: 'Notícias e acontecimentos da região.',
    href: 'https://cajaibanoticias.com.br/',
    type: 'site'
  },
  {
    name: 'Jornal Candeias',
    description: 'Cobertura regional com notícias de São Francisco do Conde.',
    href: 'https://jornalcandeias.com.br/',
    type: 'site'
  },
  {
    name: 'RCNews',
    description: 'Notícias da região metropolitana e do Recôncavo.',
    href: 'https://rcnews.com.br/',
    type: 'site'
  },
  {
    name: 'A Tarde',
    description: 'Jornalismo estadual e cobertura da Bahia.',
    href: 'https://atarde.com.br/',
    type: 'site'
  }
]

const STATUS_LABELS: Record<InformationStatus, string> = {
  confirmed: 'Informação confirmada',
  external: 'Consulte o responsável',
  pending: 'Informação em atualização'
}

const STATUS_STYLES: Record<InformationStatus, string> = {
  confirmed: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  external: 'bg-blue-50 text-blue-800 ring-blue-200',
  pending: 'bg-amber-50 text-amber-800 ring-amber-200'
}

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function getPhoneHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

function getCategoryLabel(category: CategoryId) {
  return CATEGORIES.find(item => item.id === category)?.label ?? 'Serviço'
}

function GuideCard({ item }: { item: GuideItem }) {
  const category = CATEGORIES.find(
    categoryItem => categoryItem.id === item.category
  )

  const Icon = category?.icon ?? Info

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-[#e8e3d9] bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[#c9b98f] hover:shadow-[0_16px_40px_rgba(30,48,39,0.08)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-[#173f38]">
          <Icon size={21} strokeWidth={1.8} />
        </div>

        <span
          className={`inline-flex max-w-[180px] items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold leading-tight ring-1 ${STATUS_STYLES[item.status]}`}
        >
          {item.status === 'confirmed' ? (
            <CheckCircle2 size={12} />
          ) : item.status === 'external' ? (
            <ExternalLink size={12} />
          ) : (
            <Clock3 size={12} />
          )}
          {STATUS_LABELS[item.status]}
        </span>
      </div>

      <div className="mt-5 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9b8558]">
          {getCategoryLabel(item.category)}
        </p>

        <h3 className="mt-2 text-lg font-bold leading-snug text-[#23332b]">
          {item.title}
        </h3>

        <p className="mt-2 text-sm leading-6 text-[#69736c]">
          {item.description}
        </p>
      </div>

      <div className="mt-5 border-t border-[#eeeae2] pt-4">
        <p className="text-xs text-[#818981]">
          Responsável: <span className="font-semibold text-[#46554b]">{item.responsible}</span>
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {item.phone && (
            <a
              href={getPhoneHref(item.phone)}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#f2f4f0] px-3 text-xs font-bold text-[#173f38] transition hover:bg-[#e5ece5]"
            >
              <Phone size={14} />
              {item.phone}
            </a>
          )}

          {item.whatsapp && (
            <a
              href={`https://wa.me/${item.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#eaf4ec] px-3 text-xs font-bold text-[#22613c] transition hover:bg-[#dceee0]"
            >
              <MessageCircle size={14} />
              WhatsApp
            </a>
          )}

          {item.href && (
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex min-h-10 items-center gap-2 text-xs font-bold text-[#173f38] transition hover:text-[#a17b35]"
            >
              Acessar canal
              <ArrowUpRight
                size={15}
                className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          )}
        </div>

        {item.address && (
          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-[#778078]">
            <MapPin size={14} className="mt-0.5 shrink-0" />
            {item.address}
          </p>
        )}
      </div>
    </article>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow: string
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a4864e]">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-2xl font-bold tracking-tight text-[#20342b] sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  )
}

export default function GuiaDoMoradorPage() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<CategoryId>('todos')
  const [showAll, setShowAll] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const filteredItems = useMemo(() => {
    const query = normalizeText(search)

    return GUIDE_ITEMS.filter(item => {
      const matchesCategory =
        activeCategory === 'todos' || item.category === activeCategory

      const searchableText = normalizeText(
        [
          item.title,
          item.description,
          item.responsible,
          item.address ?? '',
          ...(item.keywords ?? [])
        ].join(' ')
      )

      const matchesSearch = !query || searchableText.includes(query)

      return matchesCategory && matchesSearch
    })
  }, [activeCategory, search])

  const displayedItems = showAll
    ? filteredItems
    : filteredItems.slice(0, 6)

  const featuredItems = GUIDE_ITEMS.filter(item => item.featured)

  function handleCategoryChange(category: CategoryId) {
    setActiveCategory(category)
    setShowAll(false)
  }

  function handleSearch(value: string) {
    setSearch(value)
    setShowAll(false)
    if (value.trim()) {
      setActiveCategory('todos')
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f7f2] text-[#29352d]">
      {/* Navegação interna do Guia */}
      <div className="border-b border-[#e9e4d9] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold text-[#637067] transition hover:text-[#173f38]"
          >
            <ArrowDownRight size={15} className="rotate-45" />
            Voltar ao portal SFC
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            <a
              href="#servicos"
              className="text-xs font-semibold text-[#68736b] transition hover:text-[#173f38]"
            >
              Serviços
            </a>
            <a
              href="#transporte"
              className="text-xs font-semibold text-[#68736b] transition hover:text-[#173f38]"
            >
              Transportes
            </a>
            <a
              href="#telefones"
              className="text-xs font-semibold text-[#68736b] transition hover:text-[#173f38]"
            >
              Telefones úteis
            </a>
            <a
              href="#noticias"
              className="text-xs font-semibold text-[#68736b] transition hover:text-[#173f38]"
            >
              Notícias
            </a>
          </div>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(value => !value)}
            className="flex size-9 items-center justify-center rounded-lg border border-[#e8e5dc] text-[#173f38] md:hidden"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="border-t border-[#eeeae2] bg-white px-4 py-3 md:hidden">
            {[
              ['Serviços', '#servicos'],
              ['Transportes', '#transporte'],
              ['Telefones úteis', '#telefones'],
              ['Notícias', '#noticias']
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="block border-b border-[#f0ede7] py-3 text-sm font-semibold text-[#46554b] last:border-0"
              >
                {label}
              </a>
            ))}
          </nav>
        )}
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#173f38]">
        <div className="pointer-events-none absolute -right-24 -top-32 size-[430px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-5 -top-12 size-[280px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-44 left-[35%] size-[360px] rounded-full border border-white/[0.07]" />

        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8 lg:pb-20 lg:pt-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d8b879]/30 bg-white/[0.07] px-3 py-1.5">
              <span className="size-1.5 rounded-full bg-[#d8b879]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#e4c98e]">
                Informação útil para o dia a dia
              </span>
            </div>

            <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Guia do
              <br />
              <span className="text-[#d8b879]">Morador.</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              Serviços, transportes, contatos e informações importantes de
              São Francisco do Conde reunidos em um só lugar.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#servicos"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#d8b879] px-5 text-sm font-bold text-[#25372d] transition hover:bg-[#e5ca91]"
              >
                Encontrar um serviço
                <ArrowRight size={17} />
              </a>

              <a
                href="#telefones"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Phone size={16} />
                Telefones úteis
              </a>
            </div>
          </div>

          {/* Busca */}
          <div className="mt-10 max-w-3xl rounded-2xl bg-white p-2 shadow-[0_20px_60px_rgba(0,0,0,0.18)] sm:mt-12">
            <div className="flex min-h-14 items-center gap-3 px-3">
              <Search size={21} className="shrink-0 text-[#8b948c]" />

              <input
                type="search"
                value={search}
                onChange={event => handleSearch(event.target.value)}
                placeholder="O que você precisa encontrar?"
                aria-label="Buscar serviços, transportes e contatos"
                className="min-w-0 flex-1 border-0 bg-transparent text-sm text-[#27372e] outline-none placeholder:text-[#9ba29b] focus:outline-none focus:ring-0"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => handleSearch('')}
                  aria-label="Limpar busca"
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[#68736b] hover:bg-[#f0f2ed]"
                >
                  <X size={17} />
                </button>
              )}

              <span className="hidden rounded-lg bg-[#f1f3ef] px-3 py-2 text-[10px] font-semibold text-[#657168] sm:inline-flex">
                BUSCA RÁPIDA
              </span>
            </div>
          </div>

          <p className="mt-4 text-xs text-white/50">
            Encontre informações por nome, assunto, serviço ou órgão responsável.
          </p>
        </div>
      </section>

      {/* Aviso de independência */}
      <section className="border-b border-[#e9e4d9] bg-[#f0eee6]">
        <div className="mx-auto flex max-w-7xl items-start gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Info size={18} className="mt-0.5 shrink-0 text-[#8b7549]" />
          <p className="text-xs leading-5 text-[#686d63] sm:text-sm">
            <strong className="text-[#39483e]">Sobre este Guia:</strong>{' '}
            uma iniciativa independente do portal SFC — A Joia do Recôncavo.
            Não somos um canal oficial da Prefeitura, da Câmara ou dos órgãos
            citados. Cada serviço é identificado com seu responsável e sua
            fonte de consulta.
          </p>
        </div>
      </section>

      {/* Acessos rápidos */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <SectionHeading
          eyebrow="Comece por aqui"
          title="Acessos importantes"
          description="Atalhos para os principais canais e serviços da cidade."
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {OFFICIAL_LINKS.map(item => {
            const Icon = item.icon

            return (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[155px] flex-col rounded-2xl border border-[#e8e3d9] bg-white p-4 transition hover:-translate-y-1 hover:border-[#c9b98f] hover:shadow-lg sm:min-h-[175px] sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-[#edf2ed] text-[#173f38]">
                    <Icon size={20} />
                  </div>
                  <ArrowUpRight
                    size={17}
                    className="text-[#a0a79f] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#173f38]"
                  />
                </div>

                <h3 className="mt-5 text-sm font-bold text-[#26372d] sm:text-base">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#7a837b]">
                  {item.description}
                </p>
              </a>
            )
          })}
        </div>
      </section>

      {/* Transporte */}
      <section
        id="transporte"
        className="scroll-mt-8 border-y border-[#e9e4d9] bg-[#f1f0e9] py-10 sm:py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Mobilidade"
            title="Como se locomover"
            description="Informações sobre ônibus municipais, linhas intermunicipais e canais de consulta."
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <article className="relative overflow-hidden rounded-2xl bg-[#173f38] p-6 text-white sm:p-8">
              <div className="pointer-events-none absolute -bottom-16 -right-10 size-52 rounded-full border border-white/10" />

              <div className="relative">
                <div className="flex size-12 items-center justify-center rounded-xl bg-white/10 text-[#d8b879]">
                  <BusFront size={24} />
                </div>

                <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-[#d8b879]">
                  Transporte municipal
                </p>

                <h3 className="mt-2 font-serif text-2xl font-bold">
                  Ônibus nos bairros e distritos
                </h3>

                <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">
                  A Atlântico informa que opera seis linhas urbanas em São
                  Francisco do Conde. Como não encontramos uma relação pública
                  atual e completa de itinerários e horários, consulte os
                  canais da empresa antes de viajar.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="https://atlanticotransportes.com.br/operacoes/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#d8b879] px-4 text-xs font-bold text-[#26372d] transition hover:bg-[#e5ca91]"
                  >
                    Atlântico Transportes
                    <ArrowUpRight size={15} />
                  </a>

                  <a
                    href="https://sigatransporte.com.br/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/20 px-4 text-xs font-bold text-white transition hover:bg-white/10"
                  >
                    Consultar no SIGA
                    <ExternalLink size={14} />
                  </a>
                </div>

                <div className="mt-6 flex items-start gap-2 border-t border-white/10 pt-5 text-xs leading-5 text-white/60">
                  <MapPin size={15} className="mt-0.5 shrink-0 text-[#d8b879]" />
                  Guichê SIGA na Rodoviária: Rua José Joaquim Bulcão, nº 59.
                  Atendimento informado pela plataforma: (71) 99673-7934.
                </div>
              </div>
            </article>

            <article className="rounded-2xl border border-[#e3dfd4] bg-white p-6 sm:p-8">
              <div className="flex size-12 items-center justify-center rounded-xl bg-[#edf2ed] text-[#173f38]">
                <TrainFront size={24} />
              </div>

              <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a4864e]">
                Transporte intermunicipal
              </p>

              <h3 className="mt-2 font-serif text-2xl font-bold text-[#20342b]">
                Conexões com outras cidades
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#758078]">
                Para viagens entre municípios, consulte a agência reguladora e
                a empresa responsável. As linhas abaixo são referências para
                iniciar a consulta, não uma tabela de horários.
              </p>

              <div className="mt-6 space-y-3">
                <div className="rounded-xl bg-[#f6f5f0] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#34453a]">
                        Linha 801
                      </p>
                      <p className="mt-1 text-xs text-[#7b847d]">
                        São Francisco do Conde — Terminal Águas Claras, via Candeias
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#e6eee7] px-2.5 py-1 text-[10px] font-bold text-[#315b3f]">
                      Avanço
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#f6f5f0] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#34453a]">
                        Linha 836
                      </p>
                      <p className="mt-1 text-xs text-[#7b847d]">
                        Camaçari — São Francisco do Conde, via BA-093
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#e6eee7] px-2.5 py-1 text-[10px] font-bold text-[#315b3f]">
                      Avanço
                    </span>
                  </div>
                </div>
              </div>

              <a
                href="https://www.agerba.ba.gov.br/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 items-center gap-2 text-xs font-bold text-[#173f38] hover:text-[#a17b35]"
              >
                Consultar AGERBA
                <ArrowUpRight size={15} />
              </a>
            </article>
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#e5dfd0] bg-[#faf8f2] p-4">
            <CircleAlert size={18} className="mt-0.5 shrink-0 text-[#9a7d42]" />
            <p className="text-xs leading-5 text-[#74766d]">
              <strong className="text-[#4a5148]">Atenção:</strong> horários,
              tarifas, itinerários e operação podem mudar. Este Guia não
              publica horários sem confirmação recente da operadora ou do
              órgão responsável.
            </p>
          </div>
        </div>
      </section>

      {/* Serviços e busca */}
      <section
        id="servicos"
        className="scroll-mt-8 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <SectionHeading
          eyebrow="Encontre o que precisa"
          title="Serviços para o morador"
          description="Pesquise por assunto ou escolha uma categoria para encontrar o canal correto."
        />

        <div className="mb-6 flex flex-wrap gap-2">
          {CATEGORIES.map(category => {
            const Icon = category.icon
            const active = activeCategory === category.id

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategoryChange(category.id)}
                aria-pressed={active}
                className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition ${
                  active
                    ? 'border-[#173f38] bg-[#173f38] text-white'
                    : 'border-[#e4e0d6] bg-white text-[#68736b] hover:border-[#b8c4b8] hover:text-[#173f38]'
                }`}
              >
                <Icon size={14} />
                {category.label}
              </button>
            )
          })}
        </div>

        {search && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl bg-[#edf2ed] px-4 py-3">
            <p className="text-xs text-[#526257]">
              Resultados para <strong>“{search}”</strong>
            </p>
            <button
              type="button"
              onClick={() => handleSearch('')}
              className="text-xs font-bold text-[#173f38] underline underline-offset-2"
            >
              Limpar busca
            </button>
          </div>
        )}

        {displayedItems.length > 0 ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {displayedItems.map(item => (
                <GuideCard key={item.id} item={item} />
              ))}
            </div>

            {filteredItems.length > displayedItems.length && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#dcd8cd] bg-white px-5 text-sm font-bold text-[#34483a] transition hover:border-[#173f38] hover:bg-[#f5f6f1]"
                >
                  Ver todos os {filteredItems.length} resultados
                  <ChevronDown size={17} />
                </button>
              </div>
            )}

            {showAll && filteredItems.length > 6 && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAll(false)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#dcd8cd] bg-white px-5 text-sm font-bold text-[#34483a] transition hover:border-[#173f38]"
                >
                  Mostrar menos
                  <ChevronDown size={16} className="rotate-180" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#d8d4c9] bg-white px-5 py-12 text-center">
            <Search size={27} className="mx-auto text-[#9ba49c]" />
            <h3 className="mt-4 font-bold text-[#34453a]">
              Nenhum resultado encontrado
            </h3>
            <p className="mt-2 text-sm text-[#7a837b]">
              Tente outro termo ou selecione uma categoria diferente.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setActiveCategory('todos')
              }}
              className="mt-5 text-sm font-bold text-[#173f38] underline underline-offset-4"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </section>

      {/* Telefones úteis */}
      <section
        id="telefones"
        className="scroll-mt-8 border-y border-[#e9e4d9] bg-[#f1f0e9] py-10 sm:py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Tenha à mão"
            title="Telefones úteis"
            description="Contatos para situações importantes e serviços essenciais."
          />

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: 'SAMU',
                number: '192',
                description: 'Urgências e emergências médicas.',
                icon: HeartPulse,
                urgent: true
              },
              {
                title: 'Polícia Civil — 21ª DT',
                number: '(71) 3651-2081',
                description: 'Atendimento da unidade policial local.',
                icon: ShieldCheck
              },
              {
                title: 'Neoenergia Coelba',
                number: '116',
                description: 'Falta de energia e atendimento.',
                icon: Zap
              },
              {
                title: 'Atlântico / SIGA',
                number: '(71) 99673-7934',
                description: 'Informações sobre transporte e atendimento.',
                icon: BusFront
              },
              {
                title: 'Câmara Municipal',
                number: '(71) 3651-1404',
                description: 'Contato institucional e ouvidoria.',
                icon: Landmark
              }
            ].map(item => {
              const Icon = item.icon

              return (
                <article
                  key={item.title}
                  className={`flex items-center gap-4 rounded-2xl border bg-white p-4 ${
                    item.urgent
                      ? 'border-[#e8c9c3]'
                      : 'border-[#e5e0d6]'
                  }`}
                >
                  <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                      item.urgent
                        ? 'bg-[#fff0ec] text-[#b34d3c]'
                        : 'bg-[#edf2ed] text-[#173f38]'
                    }`}
                  >
                    <Icon size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#34453a]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#7b847d]">
                      {item.description}
                    </p>
                    <a
                      href={getPhoneHref(item.number)}
                      className="mt-2 inline-flex text-base font-bold tracking-wide text-[#173f38] hover:text-[#a17b35]"
                    >
                      {item.number}
                    </a>
                  </div>

                  <a
                    href={getPhoneHref(item.number)}
                    aria-label={`Ligar para ${item.title}`}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#edf2ed] text-[#173f38] transition hover:bg-[#dce8dc]"
                  >
                    <Phone size={16} />
                  </a>
                </article>
              )
            })}
          </div>

          <p className="mt-5 text-xs leading-5 text-[#7b8178]">
            Em situações de risco imediato, procure os canais oficiais de
            emergência. Os demais contatos são canais de atendimento das
            respectivas instituições.
          </p>
        </div>
      </section>

      {/* Notícias */}
      <section
        id="noticias"
        className="scroll-mt-8 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <SectionHeading
          eyebrow="Acompanhe a cidade"
          title="Notícias e imprensa"
          description="Canais de comunicação que publicam notícias e acontecimentos de São Francisco do Conde e região."
        />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {NEWS_SOURCES.map(source => (
            <a
              key={source.name}
              href={source.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-2xl border border-[#e8e3d9] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#c9b98f] hover:shadow-md"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#f1f0e9] text-[#173f38]">
                {source.type === 'instagram' ? (
                  <Smartphone size={20} />
                ) : (
                  <Newspaper size={20} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-[#34453a]">
                  {source.name}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#7b847d]">
                  {source.description}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8b7549]">
                  {source.type === 'instagram' ? 'Instagram' : 'Portal de notícias'}
                  <ArrowUpRight size={12} />
                </span>
              </div>
            </a>
          ))}
        </div>

        <div className="mt-5 rounded-2xl border border-[#e8e3d9] bg-[#f8f7f2] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <Newspaper size={20} className="mt-0.5 shrink-0 text-[#8b7549]" />
            <div>
              <h3 className="text-sm font-bold text-[#34453a]">
                Informação independente
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#7b847d]">
                Os links desta seção direcionam para publicações externas.
                O Guia não representa esses veículos, não reproduz suas
                matérias e não interfere no conteúdo editorial publicado
                por cada um.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Canais institucionais */}
      <section className="bg-[#173f38] py-10 text-white sm:py-14">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center lg:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d8b879]">
              Canais institucionais
            </p>
            <h2 className="mt-3 max-w-xl font-serif text-2xl font-bold leading-tight sm:text-3xl">
              Precisa de uma informação oficial?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
              Consulte diretamente os canais da Prefeitura e da Câmara
              Municipal. Informações sobre serviços, documentos, legislação
              e atendimentos devem ser confirmadas com os órgãos responsáveis.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <a
              href="https://novo.saofranciscodoconde.ba.gov.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#d8b879] px-5 text-xs font-bold text-[#26372d] transition hover:bg-[#e5ca91]"
            >
              Portal da Prefeitura
              <ArrowUpRight size={15} />
            </a>
            <a
              href="https://www.cmsfc.ba.gov.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 px-5 text-xs font-bold text-white transition hover:bg-white/10"
            >
              Portal da Câmara
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* Rodapé */}
      <footer className="bg-[#102e29] text-white/65">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl border border-[#d8b879]/30 bg-white/5 text-xs font-black text-[#d8b879]">
                  SFC
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    Guia do Morador
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-white/40">
                    A Joia do Recôncavo
                  </p>
                </div>
              </div>

              <p className="mt-4 max-w-sm text-xs leading-6 text-white/50">
                Um guia independente para facilitar o acesso a informações,
                serviços e canais úteis de São Francisco do Conde.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#d8b879]">
                Navegação
              </h3>
              <div className="mt-4 flex flex-col gap-3 text-xs">
                <a href="#servicos" className="hover:text-white">
                  Serviços
                </a>
                <a href="#transporte" className="hover:text-white">
                  Transportes
                </a>
                <a href="#telefones" className="hover:text-white">
                  Telefones úteis
                </a>
                <a href="#noticias" className="hover:text-white">
                  Notícias
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#d8b879]">
                Transparência
              </h3>
              <p className="mt-4 text-xs leading-6 text-white/50">
                As informações são referências de consulta. Serviços,
                horários, tarifas e atendimentos são de responsabilidade
                das instituições indicadas.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-2 border-t border-white/10 pt-5 text-[10px] text-white/35 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} SFC — A Joia do Recôncavo.
            </p>
            <p>
              Guia independente. Não é um portal oficial do poder público.
            </p>
          </div>
        </div>
      </footer>
    </main>
  )
}