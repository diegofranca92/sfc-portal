import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Church,
  Factory,
  Landmark,
  Leaf,
  MapPin,
  Ship,
  Waves
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { PageIntro } from '@/components/public/sections'

export const metadata: Metadata = {
  title: 'História de São Francisco do Conde | Memória e patrimônio',
  description:
    'Conheça a história de São Francisco do Conde, no Recôncavo Baiano: os engenhos de açúcar, a presença africana, a Independência da Bahia, o patrimônio histórico e as transformações de Mataripe.',
  keywords: [
    'História de São Francisco do Conde',
    'São Francisco do Conde Bahia',
    'História do Recôncavo Baiano',
    'Engenhos de São Francisco do Conde',
    'Patrimônio histórico da Bahia',
    'Cultura afro-brasileira',
    'Engenho Cajaíba',
    'Convento de Santo Antônio'
  ]
}

const historicalMilestones = [
  {
    date: '1561',
    title: 'As primeiras sesmarias',
    description:
      'As terras da região aparecem nos registros coloniais ligadas à concessão de sesmarias a Fernão Rodrigues Castelo Branco. A ocupação portuguesa avançava sobre territórios que já eram habitados por povos indígenas.'
  },
  {
    date: 'Século XVI',
    title: 'A economia dos engenhos',
    description:
      'A produção açucareira começou a transformar a paisagem do Recôncavo. A região passou a integrar uma economia colonial conectada ao comércio atlântico, sustentada pela exploração do trabalho de africanos escravizados.'
  },
  {
    date: '1629',
    title: 'A presença franciscana',
    description:
      'Os franciscanos se estabeleceram no local onde se desenvolveu o núcleo urbano atual, em terras doadas por Gaspar Pinto dos Reis e sua esposa.'
  },
  {
    date: '1697–1698',
    title: 'A criação da vila',
    description:
      'A Vila de São Francisco da Barra de Sergipe do Conde foi fundada em 27 de novembro de 1697 e instalada em 16 de fevereiro de 1698.'
  },
  {
    date: 'Séculos XVIII e XIX',
    title: 'O território dos engenhos',
    description:
      'Casas-grandes, capelas, fábricas e estruturas de embarque marcaram a paisagem econômica e arquitetônica do município. A produção açucareira convivia com profundas desigualdades sociais.'
  },
  {
    date: '1822–1823',
    title: 'As lutas da Independência',
    description:
      'A vila participou das articulações políticas e militares que envolveram o Recôncavo Baiano durante o processo de Independência da Bahia.'
  },
  {
    date: '1938',
    title: 'A elevação à categoria de cidade',
    description:
      'São Francisco do Conde passou à categoria de cidade, consolidando uma trajetória administrativa iniciada ainda no período colonial.'
  },
  {
    date: '1950',
    title: 'A chegada da indústria do petróleo',
    description:
      'A inauguração da Refinaria Nacional de Petróleo, em Mataripe, marcou uma nova etapa econômica e industrial para o município e para a Bahia.'
  }
]

const heritagePlaces = [
  {
    number: '01',
    title: 'Igreja e Convento de Santo Antônio',
    description:
      'O conjunto franciscano está diretamente relacionado à formação do núcleo urbano. A presença do convento e das edificações religiosas contribuiu para a organização da antiga povoação e para a expansão do casario em direção à Baía de Todos os Santos.',
    image:
      'https://rcnews.com.br/portal/images/noticias/4483/1b3288eb9b15e38c715e2a2a5d196370.webp',
    imageAlt:
      'Fachada histórica do Convento de Santo Antônio em São Francisco do Conde',
    credit: 'Imagem publicada por RC News',
    source:
      'https://rcnews.com.br/portal/noticia/4483/convento-santo-antonio-em-sao-francisco-do-conde-ganha-novo-folego-com-liberacao-de-recursos-para-elaboracao-de-projeto-executivo'
  },
  {
    number: '02',
    title: 'Igreja de Nossa Senhora do Monte',
    description:
      'Localizada em uma posição elevada, com vista para a Baía de Todos os Santos, a igreja tem origem atribuída ao século XVI. O IPAC registrou sua importância histórica e iniciou processo de proteção patrimonial, destacando sua relação com a ocupação antiga do território.',
    image:
      'https://www.ba.gov.br/cultura/sites/site-secult/files/migracao_2024/arquivos/Image/igrejamonte.jpg',
    imageAlt: 'Igreja de Nossa Senhora do Monte em São Francisco do Conde',
    credit: 'Foto divulgada pelo IPAC / SECULT-BA',
    source:
      'https://www.ba.gov.br/cultura/noticia/2024-02/54024/ipac-inicia-tombamento-de-igreja-em-sao-francisco-do-conde'
  },
  {
    number: '03',
    title: 'Engenho Cajaíba',
    description:
      'Na ilha de Cajaíba, a antiga fábrica açucareira preserva elementos da arquitetura industrial do século XIX, como sua arcaria voltada para o mar. O conjunto permite compreender a relação entre a produção de açúcar, os cursos de água e o transporte marítimo.',
    image:
      'https://upload.wikimedia.org/wikipedia/commons/f/f8/Engenho_Caja%C3%ADba_S%C3%A3o_Francisco_do_Conde_Bahia_2018-0227.jpg',
    imageAlt: 'Casa-grande do Engenho Cajaíba na ilha de Cajaíba',
    credit: 'Imagem disponível na Wikimedia Commons',
    source: 'https://patrimonioindustrial.ufba.br/fabrica-do-engenho-cajaiba'
  },
  {
    number: '04',
    title: 'Igreja Matriz de São Gonçalo',
    description:
      'A Igreja Matriz de São Gonçalo integra a paisagem histórica do centro urbano e ajuda a contar a formação religiosa e arquitetônica da antiga vila. Sua presença se relaciona ao crescimento da povoação em torno do conjunto franciscano.',
    image:
      'https://upload.wikimedia.org/wikipedia/commons/3/33/Igreja_Matriz_de_S%C3%A3o_Gon%C3%A7alo_S%C3%A3o_Francisco_do_Conde_2018-0051.jpg',
    imageAlt: 'Igreja Matriz de São Gonçalo em São Francisco do Conde',
    credit: 'Paul R. Burley / Wikimedia Commons, CC BY-SA 4.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Igreja_Matriz_de_S%C3%A3o_Gon%C3%A7alo_S%C3%A3o_Francisco_do_Conde_2018-0051.jpg'
  }
]

const questions = [
  {
    question: 'Quando São Francisco do Conde foi fundada?',
    answer:
      'A vila foi fundada em 27 de novembro de 1697 e instalada oficialmente em 16 de fevereiro de 1698, com o nome de São Francisco da Barra de Sergipe do Conde. A história da ocupação colonial da região, porém, é anterior e remonta ao século XVI.'
  },
  {
    question: 'Por que a cidade recebeu esse nome?',
    answer:
      'O nome reúne uma referência religiosa a São Francisco e uma referência ao Conde de Linhares, título associado à família que herdou terras na região. A antiga denominação oficial da vila era São Francisco da Barra de Sergipe do Conde.'
  },
  {
    question: 'Qual foi a importância dos engenhos de açúcar?',
    answer:
      'Os engenhos organizaram parte importante da economia colonial do Recôncavo. Em São Francisco do Conde, estruturas como casas-grandes, capelas, fábricas e cais revelam a dimensão dessa atividade. Essa riqueza foi construída por meio da exploração do trabalho de pessoas escravizadas.'
  },
  {
    question: 'Qual foi a participação da cidade na Independência da Bahia?',
    answer:
      'São Francisco do Conde integrou as articulações políticas do Recôncavo durante a luta contra o domínio português. Entre os nomes associados a esse processo está Joaquim Inácio de Siqueira Bulcão, primeiro Barão de São Francisco, lembrado pelo IBGE por sua participação nas lutas da Independência.'
  },
  {
    question: 'O que mudou com a chegada da refinaria?',
    answer:
      'A inauguração da Refinaria Nacional de Petróleo, em Mataripe, em 1950, marcou a industrialização do município e da Bahia. A atividade petrolífera modificou relações de trabalho, infraestrutura, circulação de pessoas e a própria organização econômica do território.'
  }
]

export default function HistoryPage() {
  return (
    <>
      <PageIntro
        eyebrow='Memória e patrimônio'
        title='Conhecer o passado é compreender o território.'
        description='Entre engenhos, igrejas, águas e tradições, São Francisco do Conde guarda capítulos fundamentais da formação do Recôncavo Baiano e da história do Brasil.'
        image='/images/home/patrimonio-sfc.jpg'
        breadcrumb={[
          {
            label: 'História',
            href: '/historia'
          }
        ]}
      />

      {/* Apresentação */}
      <section className='bg-white py-16 sm:py-20'>
        <div className='mx-auto flex max-w-[1100px] flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-start md:gap-16'>
          <div className='flex size-16 shrink-0 items-center justify-center rounded-full bg-[#F3EDE1] text-[#173F38]'>
            <BookOpen size={29} strokeWidth={1.4} />
          </div>

          <div className='max-w-3xl'>
            <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#173F38]'>
              Uma história que atravessa séculos
            </span>

            <h2 className='mt-4 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl'>
              Uma cidade, muitas histórias. Um território que ajudou a construir
              a Bahia.
            </h2>

            <p className='mt-5 text-sm leading-8 text-[#292A26]/70 sm:text-base'>
              Às margens da Baía de Todos os Santos, São Francisco do Conde
              reúne paisagens naturais, construções históricas e manifestações
              culturais que ajudam a compreender a formação do Recôncavo Baiano.
              Sua trajetória está ligada à ocupação colonial, à economia
              açucareira, à escravização de africanos e seus descendentes, às
              lutas políticas do século XIX e à transformação industrial do
              século XX.
            </p>

            <p className='mt-4 text-sm leading-8 text-[#292A26]/70 sm:text-base'>
              Mas a história do município não está apenas nos documentos ou nas
              construções antigas. Ela também vive nas comunidades, nas
              famílias, nos saberes tradicionais, nas celebrações, na pesca, na
              culinária e nas manifestações culturais que atravessam gerações.
            </p>

            <div className='mt-8 flex flex-wrap gap-3'>
              <div className='rounded-full bg-[#F3EDE1] px-4 py-2 text-xs font-semibold text-[#173F38]'>
                Recôncavo Baiano
              </div>
              <div className='rounded-full bg-[#F3EDE1] px-4 py-2 text-xs font-semibold text-[#173F38]'>
                Baía de Todos os Santos
              </div>
              <div className='rounded-full bg-[#F3EDE1] px-4 py-2 text-xs font-semibold text-[#173F38]'>
                Memória afro-brasileira
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Linha do tempo */}
      <section className='bg-[#F9F6F0] py-16 sm:py-24'>
        <div className='mx-auto max-w-[1100px] px-5 sm:px-8'>
          <div className='max-w-2xl'>
            <div className='flex items-center gap-3 text-[#A47B39]'>
              <CalendarDays size={19} />
              <span className='text-[10px] font-bold uppercase tracking-[0.2em]'>
                Linha do tempo
              </span>
            </div>

            <h2 className='mt-5 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl'>
              Séculos de transformações e permanências.
            </h2>

            <p className='mt-5 text-sm leading-8 text-[#292A26]/65 sm:text-base'>
              A trajetória de São Francisco do Conde é marcada por diferentes
              ciclos econômicos, disputas políticas e formas de organização
              social. Conheça alguns dos acontecimentos que ajudam a explicar a
              formação do município.
            </p>
          </div>

          <div className='relative mt-14'>
            <div className='absolute bottom-5 left-[15px] top-5 w-px bg-[#D9CDB8] sm:left-[23px]' />

            <div className='flex flex-col gap-9'>
              {historicalMilestones.map(item => (
                <article
                  key={item.date}
                  className='relative flex gap-6 sm:gap-10'>
                  <div className='relative z-10 mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border-[5px] border-[#F9F6F0] bg-[#A47B39] sm:size-12'>
                    <span className='size-2 rounded-full bg-white' />
                  </div>

                  <div className='flex-1 border-b border-[#DED5C6] pb-8'>
                    <span className='text-xs font-bold uppercase tracking-[0.16em] text-[#A47B39]'>
                      {item.date}
                    </span>

                    <h3 className='mt-2 font-display text-xl text-[#292A26] sm:text-2xl'>
                      {item.title}
                    </h3>

                    <p className='mt-3 max-w-3xl text-sm leading-7 text-[#292A26]/65'>
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <p className='mt-8 text-xs leading-6 text-[#292A26]/50'>
            Nota histórica: 1561 corresponde a um marco documental de concessão
            de terras, não à fundação da cidade. A formação da vila ocorreu em
            1697–1698.
          </p>
        </div>
      </section>

      {/* Economia açucareira */}
      <section className='bg-white py-16 sm:py-24'>
        <div className='mx-auto flex max-w-[1200px] flex-col gap-12 px-5 sm:px-8 lg:flex-row lg:items-center lg:gap-16'>
          <div className='w-full overflow-hidden rounded-sm lg:w-[48%]'>
            <img
              src='https://upload.wikimedia.org/wikipedia/commons/f/f8/Engenho_Caja%C3%ADba_S%C3%A3o_Francisco_do_Conde_Bahia_2018-0227.jpg'
              alt='Casa-grande do antigo Engenho Cajaíba, em São Francisco do Conde'
              className='h-[300px] w-full object-cover sm:h-[430px]'
              loading='lazy'
            />
            <p className='mt-2 text-[10px] leading-5 text-[#292A26]/50'>
              Engenho Cajaíba. Imagem disponível na Wikimedia Commons.
            </p>
          </div>

          <div className='flex-1'>
            <div className='flex items-center gap-3 text-[#A47B39]'>
              <Landmark size={19} />
              <span className='text-[10px] font-bold uppercase tracking-[0.2em]'>
                Economia colonial
              </span>
            </div>

            <h2 className='mt-5 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl'>
              O açúcar moldou a paisagem e a sociedade.
            </h2>

            <p className='mt-5 text-sm leading-8 text-[#292A26]/70'>
              Durante o período colonial, o Recôncavo Baiano tornou-se uma das
              regiões mais importantes da produção açucareira. A fertilidade das
              terras, a proximidade da Baía de Todos os Santos e as
              possibilidades de transporte marítimo favoreceram a instalação de
              engenhos e o escoamento da produção.
            </p>

            <p className='mt-4 text-sm leading-8 text-[#292A26]/70'>
              Em São Francisco do Conde, essa economia deixou marcas
              arquitetônicas e territoriais. Engenhos, casas-grandes, capelas,
              fábricas e antigos pontos de embarque ainda ajudam a reconhecer a
              dimensão dessa atividade na história local.
            </p>

            <p className='mt-4 text-sm leading-8 text-[#292A26]/70'>
              A antiga fábrica do Engenho Cajaíba, na ilha de mesmo nome, é um
              exemplo expressivo desse patrimônio. Seu conjunto industrial, com
              arcaria voltada para o mar, revela como a produção açucareira
              estava ligada à navegação e à circulação de mercadorias.
            </p>

            <a
              href='https://patrimonioindustrial.ufba.br/fabrica-do-engenho-cajaiba'
              target='_blank'
              rel='noreferrer'
              className='mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#173F38] hover:text-[#A47B39]'>
              Conhecer o inventário da UFBA
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* Escravidão e resistência */}
      <section className='bg-[#173F38] py-16 text-white sm:py-24'>
        <div className='mx-auto max-w-[1100px] px-5 sm:px-8'>
          <div className='max-w-3xl'>
            <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#D8B879]'>
              Memória, trabalho e resistência
            </span>

            <h2 className='mt-5 font-display text-3xl leading-tight sm:text-4xl'>
              A riqueza dos engenhos também conta uma história de violência,
              resistência e permanência.
            </h2>

            <p className='mt-6 text-sm leading-8 text-white/75 sm:text-base'>
              A prosperidade da economia açucareira não pode ser compreendida
              sem reconhecer a escravização de milhares de africanos e seus
              descendentes. Foram essas pessoas que, submetidas à violência do
              sistema colonial, realizaram grande parte do trabalho que
              sustentava os engenhos e a riqueza de seus proprietários.
            </p>

            <p className='mt-4 text-sm leading-8 text-white/75 sm:text-base'>
              A história, porém, não se resume à exploração. Famílias negras
              construíram redes de solidariedade, desenvolveram estratégias de
              sobrevivência, negociaram espaços de autonomia e protagonizaram
              formas de resistência. Após a abolição, em 1888, muitas
              comunidades continuaram enfrentando desigualdades e disputando
              condições de trabalho, moradia e permanência em seus territórios.
            </p>

            <p className='mt-4 text-sm leading-8 text-white/75 sm:text-base'>
              Pesquisas desenvolvidas por estudiosas e pesquisadores ligados à
              UNILAB investigam justamente as trajetórias de comunidades negras
              rurais de São Francisco do Conde no final do século XIX e ao longo
              do século XX. Essa memória é fundamental para compreender a
              identidade do município.
            </p>

            <div className='mt-9 rounded-sm border border-white/15 bg-white/5 p-6 sm:p-8'>
              <p className='font-display text-xl leading-relaxed text-[#E5CC9D] sm:text-2xl'>
                “A história de São Francisco do Conde também é a história das
                pessoas que construíram o território, mesmo quando seus nomes
                não foram registrados nos documentos oficiais.”
              </p>
              <p className='mt-4 text-xs leading-6 text-white/50'>
                Reflexão editorial a partir das pesquisas sobre escravidão e
                pós-emancipação no município.
              </p>
            </div>

            <a
              href='https://abpnrevista.org.br/site/article/view/933'
              target='_blank'
              rel='noreferrer'
              className='mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#D8B879] hover:text-white'>
              Ler pesquisa sobre escravidão e pós-emancipação
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* Patrimônio arquitetônico */}
      <section className='bg-[#F9F6F0] py-16 sm:py-24'>
        <div className='mx-auto max-w-[1200px] px-5 sm:px-8'>
          <div className='max-w-2xl'>
            <div className='flex items-center gap-3 text-[#A47B39]'>
              <Church size={19} />
              <span className='text-[10px] font-bold uppercase tracking-[0.2em]'>
                Patrimônio histórico
              </span>
            </div>

            <h2 className='mt-5 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl'>
              Construções que guardam a memória do território.
            </h2>

            <p className='mt-5 text-sm leading-8 text-[#292A26]/65 sm:text-base'>
              Igrejas, conventos, engenhos e conjuntos arquitetônicos são
              testemunhos materiais de diferentes momentos da história
              franciscana. Conhecer esses lugares é também compreender as
              relações sociais, econômicas e religiosas que marcaram o
              município.
            </p>
          </div>

          <div className='mt-12 flex flex-col gap-8'>
            {heritagePlaces.map((place, index) => (
              <article
                key={place.number}
                className={`flex flex-col overflow-hidden rounded-sm bg-white shadow-sm ${
                  index % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'
                }`}>
                <div className='w-full md:w-[45%]'>
                  <img
                    src={place.image}
                    alt={place.imageAlt}
                    className='h-[250px] w-full object-cover sm:h-[320px] md:h-full md:min-h-[320px]'
                    loading='lazy'
                  />
                </div>

                <div className='flex flex-1 flex-col justify-center p-7 sm:p-10'>
                  <span className='text-xs font-bold tracking-[0.2em] text-[#A47B39]'>
                    {place.number} / PATRIMÔNIO
                  </span>

                  <h3 className='mt-4 font-display text-2xl text-[#292A26] sm:text-3xl'>
                    {place.title}
                  </h3>

                  <p className='mt-4 text-sm leading-7 text-[#292A26]/65'>
                    {place.description}
                  </p>

                  <p className='mt-4 text-[10px] leading-5 text-[#292A26]/45'>
                    {place.credit}
                  </p>

                  <a
                    href={place.source}
                    target='_blank'
                    rel='noreferrer'
                    className='mt-5 inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#173F38] hover:text-[#A47B39]'>
                    Consultar referência
                    <ArrowRight size={16} />
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className='mt-10 rounded-sm border border-[#E2D8C8] bg-white p-6 sm:p-8'>
            <div className='flex items-start gap-4'>
              <Landmark size={24} className='mt-1 shrink-0 text-[#A47B39]' />
              <div>
                <h3 className='font-display text-xl text-[#292A26]'>
                  A importância da preservação
                </h3>
                <p className='mt-3 text-sm leading-7 text-[#292A26]/65'>
                  O Instituto do Patrimônio Artístico e Cultural da Bahia (IPAC)
                  mantém registros de bens históricos de São Francisco do Conde,
                  incluindo referências ao conjunto arquitetônico da Praça da
                  Independência e a edificações históricas do município. A
                  preservação desses espaços é essencial para que as próximas
                  gerações possam conhecer e interpretar sua história.
                </p>
                <a
                  href='https://www.ba.gov.br/ipac/bens-registrados-metropolitano-de-salvador'
                  target='_blank'
                  rel='noreferrer'
                  className='mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#173F38]'>
                  Consultar inventário do IPAC
                  <ArrowRight size={16} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Independência */}
      <section className='bg-white py-16 sm:py-24'>
        <div className='mx-auto flex max-w-[1100px] flex-col gap-10 px-5 sm:px-8 md:flex-row md:items-center md:gap-16'>
          <div className='flex size-16 shrink-0 items-center justify-center rounded-full bg-[#F3EDE1] text-[#173F38]'>
            <Landmark size={29} strokeWidth={1.4} />
          </div>

          <div className='flex-1'>
            <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#A47B39]'>
              Independência da Bahia
            </span>

            <h2 className='mt-4 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl'>
              O Recôncavo também foi palco da luta pela liberdade.
            </h2>

            <p className='mt-5 text-sm leading-8 text-[#292A26]/70 sm:text-base'>
              No processo de Independência da Bahia, o Recôncavo teve papel
              decisivo nas articulações contra o domínio português. São
              Francisco do Conde participou desse contexto político e militar,
              assim como outras vilas da região.
            </p>

            <p className='mt-4 text-sm leading-8 text-[#292A26]/70 sm:text-base'>
              Entre os nomes ligados à história local está Joaquim Inácio de
              Siqueira Bulcão, natural do município e primeiro Barão de São
              Francisco. O IBGE registra sua participação nas lutas da
              Independência e a tradição que o associa à memória da liberdade
              baiana.
            </p>

            <p className='mt-4 text-sm leading-8 text-[#292A26]/70 sm:text-base'>
              A Praça da Independência é um dos espaços que ajudam a manter viva
              essa memória política na paisagem urbana.
            </p>

            <a
              href='https://www.ba.gov.br/cultura/noticia/2024-02/52423/rota-da-independencia-visita-sao-francisco-do-conde'
              target='_blank'
              rel='noreferrer'
              className='mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#173F38]'>
              Conhecer a Rota da Independência
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* Petróleo e Mataripe */}
      <section className='bg-[#EEE8DC] py-16 sm:py-24'>
        <div className='mx-auto flex max-w-[1100px] flex-col gap-10 px-5 sm:px-8 md:flex-row md:items-center md:gap-16'>
          <div className='flex size-16 shrink-0 items-center justify-center rounded-full bg-white text-[#173F38]'>
            <Factory size={29} strokeWidth={1.4} />
          </div>

          <div className='flex-1'>
            <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#A47B39]'>
              Século XX · Industrialização
            </span>

            <h2 className='mt-4 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl'>
              De uma economia açucareira à força da indústria do petróleo.
            </h2>

            <p className='mt-5 text-sm leading-8 text-[#292A26]/70 sm:text-base'>
              A história de São Francisco do Conde também foi profundamente
              transformada pela exploração de petróleo. Em setembro de 1950, foi
              inaugurada em Mataripe a Refinaria Nacional de Petróleo,
              posteriormente conhecida como Refinaria Landulpho Alves.
            </p>

            <p className='mt-4 text-sm leading-8 text-[#292A26]/70 sm:text-base'>
              A instalação da refinaria representou um marco da industrialização
              baiana. A atividade trouxe novas relações de trabalho,
              infraestrutura e circulação econômica, alterando a dinâmica de
              comunidades que historicamente estavam ligadas à agricultura, à
              pesca, à mariscagem e ao trabalho rural.
            </p>

            <p className='mt-4 text-sm leading-8 text-[#292A26]/70 sm:text-base'>
              Essa transformação também faz parte da memória dos moradores: a
              chegada de trabalhadores, as mudanças na paisagem e os impactos da
              atividade industrial sobre o território e seus modos de vida.
            </p>

            <a
              href='https://static.scielo.org/scielobooks/jpst2/pdf/brito-9788523209216.pdf'
              target='_blank'
              rel='noreferrer'
              className='mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#173F38]'>
              Ler pesquisa sobre a Petrobras e o Recôncavo
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* Território e natureza */}
      <section className='bg-white py-16 sm:py-24'>
        <div className='mx-auto max-w-[1100px] px-5 sm:px-8'>
          <div className='grid gap-10 md:grid-cols-2 md:items-center'>
            <div>
              <div className='flex items-center gap-3 text-[#A47B39]'>
                <Waves size={19} />
                <span className='text-[10px] font-bold uppercase tracking-[0.2em]'>
                  Território e natureza
                </span>
              </div>

              <h2 className='mt-5 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl'>
                A Baía de Todos os Santos também conta essa história.
              </h2>

              <p className='mt-5 text-sm leading-8 text-[#292A26]/70'>
                A relação com as águas é parte fundamental da formação de São
                Francisco do Conde. A Baía de Todos os Santos, suas ilhas,
                enseadas e áreas de manguezal influenciaram a ocupação do
                território, a circulação de pessoas e mercadorias e as
                atividades tradicionais de pesca e mariscagem.
              </p>

              <p className='mt-4 text-sm leading-8 text-[#292A26]/70'>
                Essa geografia não é apenas cenário. Ela participa da identidade
                local, da alimentação, dos conhecimentos transmitidos entre
                gerações e das formas de relação das comunidades com o ambiente.
              </p>
            </div>

            <div className='flex flex-col gap-4'>
              <div className='flex items-start gap-4 rounded-sm bg-[#F9F6F0] p-5'>
                <Ship className='mt-1 shrink-0 text-[#A47B39]' size={22} />
                <div>
                  <h3 className='font-semibold text-[#292A26]'>
                    Circulação marítima
                  </h3>
                  <p className='mt-2 text-sm leading-7 text-[#292A26]/65'>
                    As águas conectaram engenhos, povoados, ilhas e centros
                    comerciais, participando da economia regional.
                  </p>
                </div>
              </div>

              <div className='flex items-start gap-4 rounded-sm bg-[#F9F6F0] p-5'>
                <Waves className='mt-1 shrink-0 text-[#A47B39]' size={22} />
                <div>
                  <h3 className='font-semibold text-[#292A26]'>
                    Pesca e mariscagem
                  </h3>
                  <p className='mt-2 text-sm leading-7 text-[#292A26]/65'>
                    Saberes tradicionais e atividades de subsistência continuam
                    ligados aos ciclos das marés e aos ambientes costeiros.
                  </p>
                </div>
              </div>

              <div className='flex items-start gap-4 rounded-sm bg-[#F9F6F0] p-5'>
                <Leaf className='mt-1 shrink-0 text-[#A47B39]' size={22} />
                <div>
                  <h3 className='font-semibold text-[#292A26]'>
                    Manguezais e biodiversidade
                  </h3>
                  <p className='mt-2 text-sm leading-7 text-[#292A26]/65'>
                    Os manguezais são ecossistemas essenciais para a vida
                    costeira, a biodiversidade e a manutenção de práticas
                    tradicionais.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cultura e memória viva */}
      <section className='bg-[#173F38] py-16 text-white sm:py-24'>
        <div className='mx-auto max-w-[1100px] px-5 sm:px-8'>
          <div className='max-w-3xl'>
            <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#D8B879]'>
              Patrimônio imaterial
            </span>

            <h2 className='mt-5 font-display text-3xl leading-tight sm:text-4xl'>
              A história não ficou no passado. Ela continua viva nas pessoas.
            </h2>

            <p className='mt-5 text-sm leading-8 text-white/75 sm:text-base'>
              A identidade cultural de São Francisco do Conde é resultado de
              encontros, conflitos, trocas e continuidades. A presença africana
              e afro-brasileira está profundamente relacionada às expressões
              culturais, às formas de organização comunitária, à religiosidade,
              à música, à dança e aos conhecimentos tradicionais do município.
            </p>

            <p className='mt-4 text-sm leading-8 text-white/75 sm:text-base'>
              Samba de roda, capoeira, manifestações populares, grupos
              culturais, celebrações religiosas e festas tradicionais são parte
              de um patrimônio que não se limita aos edifícios: ele depende das
              pessoas que mantêm esses saberes em movimento.
            </p>

            <p className='mt-4 text-sm leading-8 text-white/75 sm:text-base'>
              O Plano Municipal de Cultura, instituído pela Lei Municipal nº
              754/2024, reconhece a importância do mapeamento cultural, das
              comunidades tradicionais, das manifestações e da preservação da
              memória local.
            </p>

            <div className='mt-9 flex flex-wrap gap-4'>
              <Link
                href='/cultura'
                className='btn h-12 min-h-12 border-0 bg-[#C49A50] px-6 text-sm font-semibold text-[#292A26] shadow-none hover:bg-[#D6AF6A]'>
                Conhecer nossa cultura
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Curiosidades e perguntas */}
      <section className='bg-[#F9F6F0] py-16 sm:py-24'>
        <div className='mx-auto max-w-[1100px] px-5 sm:px-8'>
          <div className='grid gap-12 md:grid-cols-[0.8fr_1.2fr]'>
            <div>
              <div className='flex items-center gap-3 text-[#A47B39]'>
                <MapPin size={19} />
                <span className='text-[10px] font-bold uppercase tracking-[0.2em]'>
                  Você sabia?
                </span>
              </div>

              <h2 className='mt-5 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl'>
                Detalhes que ajudam a conhecer melhor a cidade.
              </h2>

              <p className='mt-5 text-sm leading-8 text-[#292A26]/65'>
                A história de São Francisco do Conde reúne acontecimentos locais
                que também ajudam a compreender processos mais amplos da
                história da Bahia e do Brasil.
              </p>

              <div className='mt-8 border-l-2 border-[#C49A50] pl-5'>
                <p className='font-display text-2xl text-[#173F38]'>
                  Mário Augusto Teixeira de Freitas
                </p>
                <p className='mt-2 text-sm leading-7 text-[#292A26]/65'>
                  O município é também o local de nascimento de Mário Augusto
                  Teixeira de Freitas, idealizador e fundador do Instituto
                  Brasileiro de Geografia e Estatística (IBGE), segundo o
                  registro histórico do próprio instituto.
                </p>
              </div>
            </div>

            <div>
              <h3 className='mb-5 font-display text-2xl text-[#292A26]'>
                Perguntas sobre a história do município
              </h3>

              <div className='flex flex-col gap-3'>
                {questions.map((item, index) => (
                  <details
                    key={item.question}
                    className='collapse collapse-arrow border border-[#E2D8C8] bg-white'
                    name='history-faq'
                    open={index === 0}>
                    <summary className='collapse-title min-h-14 text-sm font-semibold text-[#292A26]'>
                      {item.question}
                    </summary>
                    <div className='collapse-content text-sm leading-7 text-[#292A26]/65'>
                      <p>{item.answer}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fontes e referências */}
      <section className='bg-white py-14 sm:py-16'>
        <div className='mx-auto max-w-[1100px] px-5 sm:px-8'>
          <div className='border-t border-[#E2D8C8] pt-8'>
            <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#A47B39]'>
              Pesquisa e documentação
            </span>

            <h2 className='mt-4 font-display text-2xl text-[#292A26]'>
              Fontes para conhecer mais.
            </h2>

            <p className='mt-3 max-w-2xl text-sm leading-7 text-[#292A26]/60'>
              O conteúdo desta página foi elaborado a partir de registros
              históricos, documentos institucionais e pesquisas acadêmicas.
              Consulte algumas das referências utilizadas:
            </p>

            <div className='mt-7 flex flex-col divide-y divide-[#E2D8C8]'>
              <a
                href='https://biblioteca.ibge.gov.br/visualizacao/dtb/bahia/saofranciscodoconde.pdf'
                target='_blank'
                rel='noreferrer'
                className='flex items-center justify-between gap-4 py-4 text-sm text-[#292A26] hover:text-[#A47B39]'>
                <span>
                  <strong>IBGE</strong>
                  <span className='block text-xs text-[#292A26]/50'>
                    Histórico municipal de São Francisco do Conde
                  </span>
                </span>
                <ArrowRight size={17} />
              </a>

              <a
                href='https://www.ba.gov.br/ipac/bens-registrados-metropolitano-de-salvador'
                target='_blank'
                rel='noreferrer'
                className='flex items-center justify-between gap-4 py-4 text-sm text-[#292A26] hover:text-[#A47B39]'>
                <span>
                  <strong>IPAC — Governo da Bahia</strong>
                  <span className='block text-xs text-[#292A26]/50'>
                    Bens tombados e referências patrimoniais
                  </span>
                </span>
                <ArrowRight size={17} />
              </a>

              <a
                href='https://revistas.unilab.edu.br/njingaesape/article/view/804'
                target='_blank'
                rel='noreferrer'
                className='flex items-center justify-between gap-4 py-4 text-sm text-[#292A26] hover:text-[#A47B39]'>
                <span>
                  <strong>UNILAB</strong>
                  <span className='block text-xs text-[#292A26]/50'>
                    Guia de fontes, sociedade e açúcar em São Francisco do Conde
                  </span>
                </span>
                <ArrowRight size={17} />
              </a>

              <a
                href='https://abpnrevista.org.br/site/article/view/933'
                target='_blank'
                rel='noreferrer'
                className='flex items-center justify-between gap-4 py-4 text-sm text-[#292A26] hover:text-[#A47B39]'>
                <span>
                  <strong>Revista da ABPN / UNILAB</strong>
                  <span className='block text-xs text-[#292A26]/50'>
                    Escravidão e trajetórias do pós-emancipação no município
                  </span>
                </span>
                <ArrowRight size={17} />
              </a>

              <a
                href='https://cmsfc.ba.gov.br/downloads/publicacoes/lei-municipal-n-754-de-16-de-dezembro-de-2024---institui-o-p_23122024124559.pdf'
                target='_blank'
                rel='noreferrer'
                className='flex items-center justify-between gap-4 py-4 text-sm text-[#292A26] hover:text-[#A47B39]'>
                <span>
                  <strong>Plano Municipal de Cultura — Lei nº 754/2024</strong>
                  <span className='block text-xs text-[#292A26]/50'>
                    Mapeamento cultural e diretrizes de preservação da memória
                  </span>
                </span>
                <ArrowRight size={17} />
              </a>

              <a
                href='https://patrimonioindustrial.ufba.br/fabrica-do-engenho-cajaiba'
                target='_blank'
                rel='noreferrer'
                className='flex items-center justify-between gap-4 py-4 text-sm text-[#292A26] hover:text-[#A47B39]'>
                <span>
                  <strong>UFBA — Patrimônio Arquitetônico Industrial</strong>
                  <span className='block text-xs text-[#292A26]/50'>
                    Inventário da antiga fábrica do Engenho Cajaíba
                  </span>
                </span>
                <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Encerramento */}
      <section className='bg-[#173F38] py-16 sm:py-20'>
        <div className='mx-auto flex max-w-[1100px] flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-center md:justify-between'>
          <div className='max-w-2xl'>
            <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#D8B879]'>
              SFC — A Joia do Recôncavo
            </span>

            <h2 className='mt-5 font-display text-3xl leading-tight text-white sm:text-4xl'>
              A história também pode ser vivida, percorrida e descoberta.
            </h2>

            <p className='mt-5 text-sm leading-7 text-white/65'>
              Conheça os lugares, as paisagens e os patrimônios que fazem de São
              Francisco do Conde um território singular no Recôncavo Baiano.
            </p>
          </div>

          <Link
            href='/turismo'
            className='btn h-13 min-h-13 shrink-0 border-0 bg-[#C49A50] px-7 text-sm font-semibold text-[#292A26] shadow-none hover:bg-[#D6AF6A]'>
            Explorar atrativos
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  )
}
