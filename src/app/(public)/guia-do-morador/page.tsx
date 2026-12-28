
'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowDownRight,
  ArrowRight,
  BriefcaseBusiness,
  BusFront,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  Landmark,
  MapPin,
  Newspaper,
  Search,
  ShieldCheck,
  Siren,
  TrainFront,
  Users,
  Wallet,
  X
} from 'lucide-react'

type GuideCategory =
  | 'trabalho'
  | 'transporte'
  | 'servicos'
  | 'educacao'
  | 'cidadania'
  | 'noticias'

type GuideItem = {
  id: string
  title: string
  description: string
  category: GuideCategory
  keywords: string[]
  href: string
  action: string
  tag?: string
  local?: boolean
  external?: boolean
}

const categories: {
  id: 'todos' | GuideCategory
  label: string
}[] = [
  { id: 'todos', label: 'Tudo' },
  { id: 'trabalho', label: 'Emprego e renda' },
  { id: 'transporte', label: 'Transporte' },
  { id: 'servicos', label: 'Serviços úteis' },
  { id: 'educacao', label: 'Cursos e formação' },
  { id: 'cidadania', label: 'Cidadania' },
  { id: 'noticias', label: 'Notícias' }
]

const guideItems: GuideItem[] = [
  {
    id: 'sinebahia-sfc',
    title: 'SineBahia de São Francisco do Conde',
    description:
      'Procure a unidade local para intermediação de mão de obra, seguro-desemprego e serviços relacionados à Carteira de Trabalho.',
    category: 'trabalho',
    keywords: [
      'emprego',
      'vaga',
      'trabalho',
      'curriculo',
      'carteira',
      'desemprego',
      'sine',
      'sinebahia',
      'praça da independência'
    ],
    href: 'https://www.ba.gov.br/trabalho/33/intermediacao-para-o-trabalho-unidades-do-sinebahia',
    action: 'Consultar unidade e serviços',
    tag: 'Atendimento em São Francisco do Conde',
    local: true,
    external: true
  },
  {
    id: 'acelen',
    title: 'Trabalhe na Acelen — Refinaria de Mataripe',
    description:
      'Consulte vagas, cadastre seu currículo e acompanhe oportunidades da empresa responsável pela Refinaria de Mataripe.',
    category: 'trabalho',
    keywords: [
      'acelen',
      'refinaria',
      'mataripe',
      'industria',
      'industrial',
      'petroleo',
      'energia',
      'emprego',
      'vaga',
      'curriculo'
    ],
    href: 'https://acelen.jobs.recrut.ai/',
    action: 'Ver vagas e cadastrar currículo',
    tag: 'Indústria na região',
    local: true,
    external: true
  },
  {
    id: 'construcap-mataripe',
    title: 'Construcap — Projeto Biorrefinaria',
    description:
      'Acompanhe oportunidades relacionadas às obras da Biorrefinaria em São Francisco do Conde. Confira os requisitos e a situação de cada processo antes de se candidatar.',
    category: 'trabalho',
    keywords: [
      'construcap',
      'biorrefinaria',
      'mataripe',
      'obra',
      'construção',
      'motorista',
      'almoxarife',
      'emprego',
      'vaga',
      'industrial'
    ],
    href: 'https://construcap.jobs.recrut.ai/',
    action: 'Consultar oportunidades',
    tag: 'Oportunidades locais',
    local: true,
    external: true
  },
  {
    id: 'braskem',
    title: 'Braskem — Carreiras em Camaçari',
    description:
      'Pesquise oportunidades na Braskem e filtre por Camaçari, município importante do polo industrial da região metropolitana.',
    category: 'trabalho',
    keywords: [
      'braskem',
      'camacari',
      'polo industrial',
      'indústria',
      'tecnico',
      'engenharia',
      'emprego',
      'vaga',
      'carreira'
    ],
    href: 'https://epiw.fa.la1.oraclecloud.com/hcmUI/CandidateExperience/pt-BR/sites/CX_1001/jobs?location=CAMACARI%252C+BA%252C+Brasil&locationId=300000014753730&locationLevel=city&mode=location&radius=25&radiusUnit=KM',
    action: 'Pesquisar vagas em Camaçari',
    tag: 'Polo Industrial de Camaçari',
    external: true
  },
  {
    id: 'iel',
    title: 'IEL Bahia — Estágio e oportunidades',
    description:
      'Cadastre seu perfil e consulte oportunidades de estágio, emprego, jovem aprendiz e seleção de talentos.',
    category: 'trabalho',
    keywords: [
      'iel',
      'estagio',
      'estágio',
      'jovem aprendiz',
      'emprego',
      'curriculo',
      'trabalho',
      'bahia'
    ],
    href: 'https://candidato.ielbahia.com.br/Login/',
    action: 'Acessar portal do candidato',
    external: true
  },
  {
    id: 'ciee',
    title: 'CIEE — Estágio e Jovem Aprendiz',
    description:
      'Consulte vagas de estágio e aprendizagem. A plataforma permite pesquisar por cidade, nível de ensino e tipo de oportunidade.',
    category: 'trabalho',
    keywords: [
      'ciee',
      'estagio',
      'estágio',
      'aprendiz',
      'jovem aprendiz',
      'primeiro emprego',
      'estudante',
      'salvador',
      'bahia'
    ],
    href: 'https://portal.ciee.org.br/quero-uma-vaga/estagio/',
    action: 'Buscar vagas',
    external: true
  },
  {
    id: 'senai-qualificacao',
    title: 'SENAI Bahia — Cursos de qualificação',
    description:
      'Encontre cursos de formação profissional, incluindo opções gratuitas divulgadas por processos seletivos.',
    category: 'educacao',
    keywords: [
      'senai',
      'curso',
      'cursos gratuitos',
      'qualificação',
      'qualificacao',
      'profissionalizante',
      'indústria',
      'industrial',
      'formação'
    ],
    href: 'https://www.senaibahia.com.br/para-voce/qualificacao/',
    action: 'Consultar cursos',
    tag: 'Formação profissional',
    external: true
  },
  {
    id: 'senai-on',
    title: 'SENAI ON — Vagas na indústria',
    description:
      'Plataforma de carreira que conecta alunos e ex-alunos do SENAI Bahia a oportunidades de emprego e estágio em empresas industriais.',
    category: 'educacao',
    keywords: [
      'senai on',
      'emprego',
      'estágio',
      'estagio',
      'indústria',
      'industria',
      'carreira',
      'vagas',
      'bahia'
    ],
    href: 'https://www.senaibahia.com.br/senaion/',
    action: 'Conhecer a plataforma',
    tag: 'Conexão com empresas industriais',
    external: true
  },
  {
    id: 'siga',
    title: 'SIGA — Transporte municipal',
    description:
      'Consulte informações sobre linhas, horários, previsão de chegada e recursos de acompanhamento do transporte.',
    category: 'transporte',
    keywords: [
      'siga',
      'onibus',
      'ônibus',
      'transporte',
      'horario',
      'horário',
      'linha',
      'cartao',
      'cartão',
      'rodoviária'
    ],
    href: 'https://sigatransporte.com.br/',
    action: 'Acessar SIGA',
    tag: 'Transporte em São Francisco do Conde',
    local: true,
    external: true
  },
  {
    id: 'atlantico',
    title: 'Atlântico Transportes — Operações',
    description:
      'Consulte informações institucionais sobre a operação de transporte urbano em São Francisco do Conde.',
    category: 'transporte',
    keywords: [
      'atlantico',
      'atlântico',
      'ônibus',
      'onibus',
      'transporte urbano',
      'linha urbana',
      'horário'
    ],
    href: 'https://atlanticotransportes.com.br/operacoes/',
    action: 'Consultar operações',
    tag: 'Linhas urbanas',
    local: true,
    external: true
  },
  {
    id: 'avanco',
    title: 'Avanço Transportes — Região Metropolitana',
    description:
      'Consulte informações da empresa sobre o transporte metropolitano e os destinos atendidos na região.',
    category: 'transporte',
    keywords: [
      'avanço',
      'avanco',
      'transporte metropolitano',
      'candeias',
      'camacari',
      'camaçari',
      'ônibus',
      'onibus',
      'região metropolitana'
    ],
    href: 'https://avancotransportes.com.br/',
    action: 'Acessar empresa',
    external: true
  },
  {
    id: 'prefeitura',
    title: 'Prefeitura — Serviços e atendimentos',
    description:
      'Acesse os canais municipais para localizar serviços, programas sociais, saúde, educação, tributos e informações administrativas.',
    category: 'servicos',
    keywords: [
      'prefeitura',
      'serviço',
      'servicos',
      'saúde',
      'saude',
      'educação',
      'educacao',
      'programa social',
      'bolsa família',
      'tributos',
      'matrícula'
    ],
    href: 'https://novo.saofranciscodoconde.ba.gov.br/',
    action: 'Acessar portal municipal',
    external: true
  },
  {
    id: 'embasa',
    title: 'Embasa — Água e esgotamento sanitário',
    description:
      'Acesse os canais da empresa para informações sobre abastecimento, falta de água, serviços e atendimento.',
    category: 'servicos',
    keywords: [
      'embasa',
      'água',
      'agua',
      'falta de água',
      'abastecimento',
      'esgoto',
      'conta',
      'vazamento'
    ],
    href: 'https://www.embasa.ba.gov.br/',
    action: 'Acessar Embasa',
    external: true
  },
  {
    id: 'coelba',
    title: 'Neoenergia Coelba — Energia elétrica',
    description:
      'Para informar falta de energia e consultar serviços da distribuidora, utilize os canais oficiais de atendimento.',
    category: 'servicos',
    keywords: [
      'coelba',
      'neoenergia',
      'energia',
      'luz',
      'falta de energia',
      'conta de luz',
      'poste',
      'eletricidade'
    ],
    href: 'https://www.neoenergia.com/web/bahia',
    action: 'Acessar canais da Coelba',
    external: true
  },
  {
    id: 'camara',
    title: 'Câmara Municipal — Ouvidoria e serviços',
    description:
      'Consulte a Ouvidoria, o e-SIC, a Carta de Serviços, leis municipais, pautas e informações do Legislativo.',
    category: 'cidadania',
    keywords: [
      'câmara',
      'camara',
      'vereador',
      'ouvidoria',
      'e-sic',
      'lei',
      'legislação',
      'transparência',
      'transparencia'
    ],
    href: 'https://www.cmsfc.ba.gov.br/',
    action: 'Acessar Câmara Municipal',
    external: true
  },
  {
    id: 'sfc-reporter',
    title: 'SFC Repórter — Notícias locais',
    description:
      'Acompanhe publicações e informações jornalísticas relacionadas a São Francisco do Conde.',
    category: 'noticias',
    keywords: [
      'notícia',
      'noticias',
      'notícias',
      'jornalismo',
      'sfc reporter',
      'sfc repórter',
      'cidade',
      'acontecimentos'
    ],
    href: 'https://www.instagram.com/sfcreporterbahia/',
    action: 'Acompanhar publicações',
    external: true
  }
]

const categoryLabels: Record<GuideCategory, string> = {
  trabalho: 'Emprego e renda',
  transporte: 'Transporte',
  servicos: 'Serviços úteis',
  educacao: 'Cursos e formação',
  cidadania: 'Cidadania',
  noticias: 'Notícias'
}

const quickAccess = [
  {
    title: 'Procurar emprego',
    description: 'SineBahia, indústria e oportunidades',
    icon: BriefcaseBusiness,
    href: '#trabalho'
  },
  {
    title: 'Ver transporte',
    description: 'Ônibus, linhas e informações',
    icon: BusFront,
    href: '#transporte'
  },
  {
    title: 'Serviços essenciais',
    description: 'Água, energia e Prefeitura',
    icon: Wallet,
    href: '#servicos'
  },
  {
    title: 'Cursos e formação',
    description: 'Qualificação e aprendizagem',
    icon: GraduationCap,
    href: '#educacao'
  }
]

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function GuideCard({ item }: { item: GuideItem }) {
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-[#e5dccb] bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[#c49a50] hover:shadow-lg hover:shadow-[#173f38]/5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#f3ede1] px-3 py-1 text-xs font-semibold text-[#53645b]">
          {categoryLabels[item.category]}
        </span>

        {item.local && (
          <span className="rounded-full bg-[#e9f1ec] px-3 py-1 text-xs font-semibold text-[#173f38]">
            São Francisco do Conde
          </span>
        )}
      </div>

      <h3 className="text-lg font-bold leading-snug text-[#292a26]">
        {item.title}
      </h3>

      <p className="mt-3 flex-1 text-sm leading-6 text-[#66675f]">
        {item.description}
      </p>

      {item.tag && (
        <p className="mt-4 flex items-center gap-2 text-xs font-medium text-[#8b7041]">
          <CheckCircle2 size={14} />
          {item.tag}
        </p>
      )}

      <a
        href={item.href}
        target={item.external ? '_blank' : undefined}
        rel={item.external ? 'noopener noreferrer' : undefined}
        className="mt-5 inline-flex min-h-11 items-center justify-between gap-3 border-t border-[#eee8dc] pt-4 text-sm font-bold text-[#173f38] transition hover:text-[#a77d37]"
      >
        <span>{item.action}</span>
        {item.external ? (
          <ExternalLink size={16} />
        ) : (
          <ArrowRight size={16} />
        )}
      </a>
    </article>
  )
}

export default function GuiaDoMoradorPage() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] =
    useState<(typeof categories)[number]['id']>('todos')

  const filteredItems = useMemo(() => {
    const normalizedSearch = normalizeText(search.trim())

    return guideItems.filter((item) => {
      const matchesCategory =
        activeCategory === 'todos' || item.category === activeCategory

      const searchableContent = normalizeText(
        [
          item.title,
          item.description,
          item.category,
          ...item.keywords
        ].join(' ')
      )

      const matchesSearch =
        !normalizedSearch || searchableContent.includes(normalizedSearch)

      return matchesCategory && matchesSearch
    })
  }, [search, activeCategory])

  const groupedItems = useMemo(() => {
    const groups: {
      id: GuideCategory
      title: string
      description: string
    }[] = [
      {
        id: 'trabalho',
        title: 'Trabalho e oportunidades',
        description:
          'Canais para procurar emprego, cadastrar currículo e acompanhar processos seletivos.'
      },
      {
        id: 'transporte',
        title: 'Transporte e mobilidade',
        description:
          'Informações para se deslocar dentro da cidade e pela região metropolitana.'
      },
      {
        id: 'servicos',
        title: 'Serviços do dia a dia',
        description:
          'Canais para resolver questões de água, energia e serviços municipais.'
      },
      {
        id: 'educacao',
        title: 'Cursos e formação profissional',
        description:
          'Qualificação, aprendizagem e caminhos para entrar ou crescer no mercado de trabalho.'
      },
      {
        id: 'cidadania',
        title: 'Cidadania e participação',
        description:
          'Canais para acompanhar o Legislativo e exercer seus direitos como cidadão.'
      },
      {
        id: 'noticias',
        title: 'Notícias da cidade',
        description:
          'Fontes externas para acompanhar acontecimentos e informações locais.'
      }
    ]

    return groups
      .map((group) => ({
        ...group,
        items: filteredItems.filter((item) => item.category === group.id)
      }))
      .filter((group) => group.items.length > 0)
  }, [filteredItems])

  const clearFilters = () => {
    setSearch('')
    setActiveCategory('todos')
  }

  return (
    <main className="min-h-screen bg-[#f9f6f0]">
      <section className="relative overflow-hidden bg-[#102e29] text-white">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-8 -top-16 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[#c49a50]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:px-10">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#e5c98f]">
              <MapPin size={14} />
              São Francisco do Conde · Bahia
            </div>

            <h1 className="max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              O que você precisa
              <span className="block text-[#d8b879]">
                encontrar na cidade?
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
              Um guia para facilitar o dia a dia de quem mora em São Francisco
              do Conde. Encontre oportunidades de trabalho, transporte,
              serviços, cursos e informações úteis em um só lugar.
            </p>
          </div>

          <div className="mt-9 max-w-3xl">
            <label
              htmlFor="guide-search"
              className="mb-2 block text-sm font-semibold text-white/85"
            >
              O que você está procurando?
            </label>

            <div className="flex min-h-16 items-center gap-3 rounded-2xl bg-white p-2 pl-4 shadow-2xl shadow-black/15">
              <Search className="shrink-0 text-[#173f38]" size={22} />

              <input
                id="guide-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Ex.: emprego, ônibus, curso, água, estágio..."
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-[#292a26] outline-none placeholder:text-[#99978f] sm:text-base"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Limpar busca"
                  className="rounded-xl p-2 text-[#66675f] hover:bg-[#f3ede1]"
                >
                  <X size={18} />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('guide-results')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="hidden min-h-12 items-center gap-2 rounded-xl bg-[#173f38] px-6 text-sm font-bold text-white transition hover:bg-[#244a40] sm:inline-flex"
              >
                Buscar
                <ArrowRight size={17} />
              </button>
            </div>

            <p className="mt-3 text-xs text-white/55">
              Pesquise por palavras simples. Exemplo: emprego, carteira de
              trabalho, ônibus ou falta de água.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {quickAccess.map((item) => {
              const Icon = item.icon

              return (
                <a
                  key={item.title}
                  href={item.href}
                  className="group rounded-2xl border border-white/10 bg-white/[0.06] p-4 transition hover:border-[#d8b879]/50 hover:bg-white/10 sm:p-5"
                >
                  <Icon
                    size={22}
                    className="mb-4 text-[#d8b879] transition group-hover:scale-110"
                  />
                  <span className="block text-sm font-bold text-white">
                    {item.title}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-white/55">
                    {item.description}
                  </span>
                  <ArrowDownRight
                    size={16}
                    className="mt-3 text-[#d8b879]"
                  />
                </a>
              )
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#a77d37]">
              Comece por aqui
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#292a26] sm:text-3xl">
              Acesso rápido
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#77766e]">
              Os assuntos mais procurados, organizados para você chegar mais
              rápido ao que precisa.
            </p>
          </div>

          <a
            href="#guide-results"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#173f38] hover:text-[#a77d37]"
          >
            Ver todos os serviços
            <ChevronRight size={17} />
          </a>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href="#trabalho"
            className="rounded-2xl border border-[#e5dccb] bg-white p-5 transition hover:border-[#c49a50] hover:shadow-md"
          >
            <BriefcaseBusiness className="text-[#173f38]" size={25} />
            <h3 className="mt-4 font-bold text-[#292a26]">
              Procurar emprego
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#77766e]">
              SineBahia, Refinaria de Mataripe, indústria e estágio.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#173f38]">
              Encontrar oportunidades <ArrowRight size={15} />
            </span>
          </a>

          <a
            href="#transporte"
            className="rounded-2xl border border-[#e5dccb] bg-white p-5 transition hover:border-[#c49a50] hover:shadow-md"
          >
            <BusFront className="text-[#173f38]" size={25} />
            <h3 className="mt-4 font-bold text-[#292a26]">
              Transporte
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#77766e]">
              Consulte canais de ônibus urbano e metropolitano.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#173f38]">
              Consultar transporte <ArrowRight size={15} />
            </span>
          </a>

          <a
            href="#servicos"
            className="rounded-2xl border border-[#e5dccb] bg-white p-5 transition hover:border-[#c49a50] hover:shadow-md"
          >
            <Wallet className="text-[#173f38]" size={25} />
            <h3 className="mt-4 font-bold text-[#292a26]">
              Serviços essenciais
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#77766e]">
              Água, energia elétrica e serviços municipais.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#173f38]">
              Acessar serviços <ArrowRight size={15} />
            </span>
          </a>

          <a
            href="#educacao"
            className="rounded-2xl border border-[#e5dccb] bg-white p-5 transition hover:border-[#c49a50] hover:shadow-md"
          >
            <GraduationCap className="text-[#173f38]" size={25} />
            <h3 className="mt-4 font-bold text-[#292a26]">
              Cursos e formação
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#77766e]">
              Qualificação profissional e oportunidades para estudantes.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#173f38]">
              Ver cursos <ArrowRight size={15} />
            </span>
          </a>
        </div>
      </section>

      <section
        id="trabalho"
        className="scroll-mt-24 border-y border-[#e5dccb] bg-[#f3ede1]/70"
      >
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#a77d37]">
                Emprego e renda
              </span>

              <h2 className="mt-3 text-3xl font-bold leading-tight text-[#292a26] sm:text-4xl">
                Oportunidades perto de casa e em toda a região
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#68685f]">
                São Francisco do Conde está próximo de áreas industriais
                importantes da Bahia. Por isso, reunimos canais de contratação
                locais e regionais, além de plataformas de estágio, aprendizagem
                e qualificação.
              </p>

              <div className="mt-6 rounded-2xl border border-[#d8c9a9] bg-white p-5">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 shrink-0 text-[#a77d37]" size={20} />
                  <div>
                    <h3 className="font-bold text-[#292a26]">
                      SineBahia em São Francisco do Conde
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#68685f]">
                      Praça da Independência, s/n — Centro
                      <br />
                      São Francisco do Conde — BA
                    </p>
                    <p className="mt-3 text-sm font-semibold text-[#173f38]">
                      (71) 3651-8174 / (71) 3651-8176
                    </p>
                    <p className="mt-1 break-all text-xs text-[#77766e]">
                      sinebahia.saofranciscodoconde@setre.ba.gov.br
                    </p>
                    <p className="mt-3 text-xs leading-5 text-[#77766e]">
                      O portal estadual informa atendimento externo de segunda
                      a sexta, das 8h às 14h. Confirme os horários antes de
                      se deslocar.
                    </p>
                    <a
                      href="https://www.ba.gov.br/trabalho/33/intermediacao-para-o-trabalho-unidades-do-sinebahia"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#173f38] hover:text-[#a77d37]"
                    >
                      Conferir informações oficiais
                      <ExternalLink size={15} />
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#173f38] p-5 text-white">
                <ShieldCheck className="mt-0.5 shrink-0 text-[#d8b879]" size={21} />
                <div>
                  <h3 className="text-sm font-bold">
                    Cuidado com falsas vagas
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-white/70">
                    Não pague para participar de seleção. Confira o endereço
                    oficial da empresa, os requisitos e a existência da vaga
                    antes de enviar documentos pessoais.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-[#292a26]">
                  Canais de emprego
                </h3>
                <span className="text-xs text-[#77766e]">
                  Empresas e instituições
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {guideItems
                  .filter((item) => item.category === 'trabalho')
                  .map((item) => (
                    <GuideCard key={item.id} item={item} />
                  ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="transporte"
        className="scroll-mt-24 mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10"
      >
        <div className="mb-7 flex items-start gap-4">
          <div className="rounded-2xl bg-[#e9f1ec] p-3 text-[#173f38]">
            <BusFront size={25} />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#a77d37]">
              Mobilidade
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#292a26] sm:text-3xl">
              Transporte em São Francisco do Conde
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77766e]">
              Canais para consultar o transporte urbano e buscar informações
              sobre deslocamentos pela região metropolitana.
            </p>
          </div>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#e5dccb] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <BusFront className="text-[#173f38]" size={22} />
              <h3 className="font-bold text-[#292a26]">
                SIGA — Atendimento local
              </h3>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#68685f]">
              O atendimento informado pela empresa fica no guichê SIGA, na
              Rodoviária.
            </p>
            <p className="mt-3 text-sm font-semibold text-[#173f38]">
              Rua José Joaquim Bulcão, nº 59
              <br />
              São Francisco do Conde — BA
            </p>
            <p className="mt-2 text-sm text-[#68685f]">
              Telefone/WhatsApp: (71) 99673-7934
            </p>
            <a
              href="https://sigatransporte.com.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#173f38] hover:text-[#a77d37]"
            >
              Consultar serviços e informações
              <ExternalLink size={15} />
            </a>
          </div>

          <div className="rounded-2xl border border-[#e5dccb] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <TrainFront className="text-[#173f38]" size={22} />
              <h3 className="font-bold text-[#292a26]">
                Transporte metropolitano
              </h3>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#68685f]">
              Para deslocamentos entre municípios, consulte os canais das
              operadoras e confirme a linha, o itinerário e os horários
              diretamente com a empresa.
            </p>
            <a
              href="https://avancotransportes.com.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#173f38] hover:text-[#a77d37]"
            >
              Avanço Transportes
              <ExternalLink size={15} />
            </a>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {guideItems
            .filter((item) => item.category === 'transporte')
            .map((item) => (
              <GuideCard key={item.id} item={item} />
            ))}
        </div>

        <p className="mt-5 text-xs leading-5 text-[#85847b]">
          Os horários e itinerários podem mudar. Esta página não substitui os
          canais oficiais das operadoras e não publica horários sem confirmação.
        </p>
      </section>

      <section
        id="servicos"
        className="scroll-mt-24 border-y border-[#e5dccb] bg-white"
      >
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#a77d37]">
              Para resolver o dia a dia
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#292a26] sm:text-3xl">
              Serviços úteis
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77766e]">
              Encontre os canais de atendimento das instituições que fazem
              parte da rotina do morador.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {guideItems
              .filter((item) => item.category === 'servicos')
              .map((item) => (
                <GuideCard key={item.id} item={item} />
              ))}
          </div>

          <div className="mt-8 rounded-2xl bg-[#f3ede1] p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <HeartPulse className="mt-1 shrink-0 text-[#173f38]" size={25} />
              <div>
                <h3 className="font-bold text-[#292a26]">
                  Saúde e atendimento de emergência
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#68685f]">
                  Em situações de urgência médica, ligue para o SAMU pelo
                  número 192. Para informações sobre unidades de saúde,
                  atendimento e serviços municipais, consulte os canais da
                  Prefeitura.
                </p>
                <a
                  href="https://novo.saofranciscodoconde.ba.gov.br/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#173f38]"
                >
                  Consultar Prefeitura
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="educacao"
        className="scroll-mt-24 mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10"
      >
        <div className="mb-7 flex items-start gap-4">
          <div className="rounded-2xl bg-[#f3ede1] p-3 text-[#8b7041]">
            <GraduationCap size={25} />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#a77d37]">
              Aprender e se desenvolver
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#292a26] sm:text-3xl">
              Cursos e qualificação
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77766e]">
              Formação profissional pode abrir portas para vagas na indústria,
              no comércio e em outros setores da economia baiana.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {guideItems
            .filter((item) => item.category === 'educacao')
            .map((item) => (
              <GuideCard key={item.id} item={item} />
            ))}
        </div>
      </section>

      <section
        id="cidadania"
        className="scroll-mt-24 border-y border-[#e5dccb] bg-[#f3ede1]/70"
      >
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
          <div className="mb-7 flex items-start gap-4">
            <div className="rounded-2xl bg-white p-3 text-[#173f38]">
              <Landmark size={25} />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#a77d37]">
                Participação e informação
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[#292a26] sm:text-3xl">
                Cidadania e vida pública
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77766e]">
                Canais para acompanhar decisões, consultar informações
                públicas e encaminhar manifestações.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {guideItems
              .filter((item) => item.category === 'cidadania')
              .map((item) => (
                <GuideCard key={item.id} item={item} />
              ))}
          </div>
        </div>
      </section>

      <section
        id="noticias"
        className="scroll-mt-24 mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10"
      >
        <div className="mb-7 flex items-start gap-4">
          <div className="rounded-2xl bg-[#e9f1ec] p-3 text-[#173f38]">
            <Newspaper size={25} />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#a77d37]">
              Acompanhe a cidade
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#292a26] sm:text-3xl">
              Notícias e informação local
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77766e]">
              Fontes externas para acompanhar acontecimentos de São Francisco
              do Conde e da região.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {guideItems
            .filter((item) => item.category === 'noticias')
            .map((item) => (
              <GuideCard key={item.id} item={item} />
            ))}

          <div className="flex flex-col justify-between rounded-2xl border border-dashed border-[#d8c9a9] bg-[#f3ede1]/50 p-5 sm:p-6">
            <div>
              <CalendarDays className="text-[#8b7041]" size={24} />
              <h3 className="mt-4 font-bold text-[#292a26]">
                Agenda e acontecimentos
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#68685f]">
                Para eventos, atividades culturais e novidades da cidade,
                acompanhe também o conteúdo publicado no portal SFC.
              </p>
            </div>
            <Link
              href="/eventos"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#173f38] hover:text-[#a77d37]"
            >
              Ver eventos do portal
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section
        id="guide-results"
        className="scroll-mt-24 border-t border-[#e5dccb] bg-white"
      >
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#a77d37]">
                Encontre o que procura
              </span>
              <h2 className="mt-2 text-2xl font-bold text-[#292a26] sm:text-3xl">
                Todos os canais do guia
              </h2>
              <p className="mt-2 text-sm text-[#77766e]">
                {filteredItems.length}{' '}
                {filteredItems.length === 1
                  ? 'resultado encontrado'
                  : 'resultados encontrados'}
              </p>
            </div>

            {(search || activeCategory !== 'todos') && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 self-start text-sm font-semibold text-[#8b7041] hover:text-[#173f38] lg:self-auto"
              >
                <X size={16} />
                Limpar filtros
              </button>
            )}
          </div>

          <div className="mt-7 flex gap-2 overflow-x-auto pb-3">
            {categories.map((category) => {
              const active = activeCategory === category.id

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  className={`shrink-0 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'border-[#173f38] bg-[#173f38] text-white'
                      : 'border-[#e5dccb] bg-white text-[#68685f] hover:border-[#c49a50] hover:text-[#173f38]'
                  }`}
                >
                  {category.label}
                </button>
              )
            })}
          </div>

          {filteredItems.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#d8c9a9] bg-[#f9f6f0] px-6 py-14 text-center">
              <Search className="mx-auto text-[#a77d37]" size={30} />
              <h3 className="mt-4 font-bold text-[#292a26]">
                Não encontramos esse assunto
              </h3>
              <p className="mt-2 text-sm text-[#77766e]">
                Tente usar outras palavras ou remova os filtros.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-[#173f38] px-5 py-3 text-sm font-bold text-white hover:bg-[#244a40]"
              >
                Limpar busca
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-12">
              {groupedItems.map((group) => (
                <div key={group.id}>
                  <div className="mb-5">
                    <h3 className="text-xl font-bold text-[#292a26]">
                      {group.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#77766e]">
                      {group.description}
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {group.items.map((item) => (
                      <GuideCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-[#102e29]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="flex items-center gap-2 text-[#d8b879]">
                <ShieldCheck size={19} />
                <span className="text-xs font-bold uppercase tracking-[0.16em]">
                  Transparência
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-bold text-white">
                Um guia independente para quem vive a cidade.
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/65">
                O Guia do Morador é uma iniciativa independente do portal
                SFC — A Joia do Recôncavo. Não representa a Prefeitura, a
                Câmara ou qualquer órgão citado. Os serviços, horários,
                atendimentos e oportunidades são de responsabilidade das
                instituições indicadas. Sempre que possível, apresentamos
                fontes oficiais e canais diretos para conferência.
              </p>
            </div>

            <Link
              href="/sobre"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 px-5 text-sm font-bold text-white transition hover:border-[#d8b879] hover:text-[#d8b879]"
            >
              Conheça o portal
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
