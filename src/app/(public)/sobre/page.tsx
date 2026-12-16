import { ArrowRight, BookOpen, Compass, Landmark, Users } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Sobre o SFC — A Joia do Recôncavo',
  description:
    'Conheça o SFC — A Joia do Recôncavo, um portal independente dedicado à história, cultura, turismo, patrimônio e identidade de São Francisco do Conde, Bahia.',
  alternates: {
    canonical: '/sobre'
  },
  openGraph: {
    title: 'Sobre o SFC — A Joia do Recôncavo',
    description:
      'Um espaço para conhecer, valorizar e compartilhar a história, a cultura e as belezas de São Francisco do Conde.',
    type: 'website'
  }
}

const pillars = [
  {
    icon: Compass,
    title: 'Turismo e território',
    description:
      'Apresentamos os destinos, as paisagens, as ilhas, as comunidades e as experiências que fazem parte de São Francisco do Conde.',
    href: '/turismo',
    linkLabel: 'Explorar destinos'
  },
  {
    icon: Users,
    title: 'Cultura e identidade',
    description:
      'Valorizamos os grupos culturais, mestres, artistas, manifestações populares e pessoas que mantêm vivas as tradições franciscanas.',
    href: '/cultura',
    linkLabel: 'Conhecer a cultura'
  },
  {
    icon: Landmark,
    title: 'História e patrimônio',
    description:
      'Registramos memórias, lugares, personagens e acontecimentos que ajudam a compreender a formação histórica do município.',
    href: '/historia',
    linkLabel: 'Conhecer a história'
  },
  {
    icon: BookOpen,
    title: 'Informação e memória',
    description:
      'Reunimos conteúdos, registros e referências para ampliar o conhecimento sobre a cidade e facilitar o acesso à informação.',
    href: '/eventos',
    linkLabel: 'Acompanhar a agenda'
  }
]

export default function AboutPage() {
  return (
    <main className='min-h-screen bg-base-100'>
      <section className='relative isolate overflow-hidden bg-[#173F38] text-[#F3EDE1]'>
        <div
          aria-hidden='true'
          className='absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_20%,rgba(196,154,80,0.22),transparent_35%),linear-gradient(120deg,rgba(23,63,56,1),rgba(23,63,56,0.88))]'
        />

        <div className='mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-28 lg:px-10'>
          <div className='max-w-3xl'>
            <span className='mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#D7B879]'>
              SFC — A Joia do Recôncavo
            </span>

            <h1 className='font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl'>
              Um território de histórias,
              <span className='block text-[#D7B879]'>
                cultura e identidade.
              </span>
            </h1>

            <p className='mt-7 max-w-2xl text-base leading-8 text-white/80 sm:text-lg'>
              São Francisco do Conde é feito de paisagens, memórias, tradições e
              pessoas. Este portal nasce para reunir, valorizar e compartilhar
              as riquezas de um dos territórios mais singulares do Recôncavo
              Baiano.
            </p>

            <div className='mt-9 flex flex-wrap gap-3'>
              <Link
                href='/turismo'
                className='btn border-0 bg-[#C49A50] text-[#173F38] hover:bg-[#D7B879]'>
                Descubra o município
                <ArrowRight size={17} />
              </Link>

              <Link
                href='/cultura'
                className='btn btn-outline border-white/40 text-white hover:border-white hover:bg-white hover:text-[#173F38]'>
                Explore nossa cultura
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className='mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10'>
        <div className='grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20'>
          <div>
            <span className='text-xs font-bold uppercase tracking-[0.2em] text-[#A77B36]'>
              Nossa proposta
            </span>

            <h2 className='mt-4 font-serif text-3xl leading-tight text-base-content sm:text-4xl'>
              Mais do que apresentar um lugar, queremos contar suas histórias.
            </h2>
          </div>

          <div className='space-y-5 text-base leading-8 text-base-content/75'>
            <p>
              O SFC — A Joia do Recôncavo é um portal independente de
              valorização cultural, turística e histórica de São Francisco do
              Conde, na Bahia.
            </p>

            <p>
              Nosso propósito é aproximar moradores, visitantes, pesquisadores e
              pessoas interessadas no município de suas histórias, patrimônios,
              manifestações culturais, destinos e iniciativas comunitárias.
            </p>

            <p>
              Acreditamos que preservar a memória também significa registrar
              quem constrói a cultura no presente. Por isso, queremos dar
              visibilidade aos grupos culturais, mestres, artistas, comunidades
              e iniciativas que fazem parte da identidade franciscana.
            </p>

            <p>
              Este espaço busca contribuir para que o conhecimento sobre São
              Francisco do Conde seja encontrado, compartilhado e transmitido às
              próximas gerações.
            </p>
          </div>
        </div>
      </section>

      <section className='bg-[#F3EDE1]'>
        <div className='mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10'>
          <div className='max-w-2xl'>
            <span className='text-xs font-bold uppercase tracking-[0.2em] text-[#A77B36]'>
              O que você encontra
            </span>

            <h2 className='mt-4 font-serif text-3xl text-[#292A26] sm:text-4xl'>
              Um portal para conhecer o município por diferentes caminhos.
            </h2>

            <p className='mt-5 leading-7 text-[#292A26]/70'>
              Cada seção apresenta uma parte da riqueza de São Francisco do
              Conde e ajuda a construir uma visão mais ampla do seu território e
              de sua gente.
            </p>
          </div>

          <div className='mt-10 grid gap-5 sm:grid-cols-2'>
            {pillars.map(pillar => {
              const Icon = pillar.icon

              return (
                <article
                  key={pillar.title}
                  className='rounded-2xl border border-[#D8CEBC] bg-white p-6 sm:p-8'>
                  <div className='flex size-12 items-center justify-center rounded-xl bg-[#173F38] text-[#D7B879]'>
                    <Icon size={23} />
                  </div>

                  <h3 className='mt-6 font-serif text-2xl text-[#292A26]'>
                    {pillar.title}
                  </h3>

                  <p className='mt-3 leading-7 text-[#292A26]/70'>
                    {pillar.description}
                  </p>

                  <Link
                    href={pillar.href}
                    className='mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#173F38] hover:text-[#A77B36]'>
                    {pillar.linkLabel}
                    <ArrowRight size={16} />
                  </Link>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className='mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10'>
        <div className='rounded-3xl bg-[#173F38] px-6 py-12 text-center text-[#F3EDE1] sm:px-12 sm:py-16'>
          <span className='text-xs font-bold uppercase tracking-[0.2em] text-[#D7B879]'>
            Faça parte dessa história
          </span>

          <h2 className='mx-auto mt-4 max-w-2xl font-serif text-3xl sm:text-4xl'>
            A memória de uma cidade também é construída por quem vive nela.
          </h2>

          <p className='mx-auto mt-5 max-w-2xl leading-7 text-white/75'>
            Você conhece uma história, um grupo cultural, uma tradição ou um
            lugar que merece ser apresentado? Queremos conhecer e compartilhar
            essas histórias.
          </p>

          <Link
            href='mailto:sfcminhajoia@gmail.com'
            className='btn mt-8 border-0 bg-[#C49A50] text-[#173F38] hover:bg-[#D7B879]'>
            Entre em contato
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className='border-t border-base-300'>
        <div className='mx-auto max-w-[1280px] px-5 py-8 text-sm leading-7 text-base-content/60 sm:px-8 lg:px-10'>
          <p>
            O SFC — A Joia do Recôncavo é um projeto independente e não
            representa oficialmente a Prefeitura Municipal de São Francisco do
            Conde. As informações são reunidas com finalidade cultural,
            turística, histórica e informativa.
          </p>
        </div>
      </section>
    </main>
  )
}
