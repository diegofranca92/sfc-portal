
import Link from 'next/link'
import {
  ArrowUpRight,
  BookOpenText,
  Compass,
  MapPinned,
  Newspaper,
  Search
} from 'lucide-react'

export function GuideBlogSection() {
  return (
    <section className='relative overflow-hidden bg-[#F3EDE1] py-16 sm:py-20 lg:py-24'>
      <div className='pointer-events-none absolute -left-32 top-10 size-80 rounded-full border border-[#173F38]/[0.08]' />
      <div className='pointer-events-none absolute -right-32 bottom-0 size-96 rounded-full border border-[#C49A50]/20' />

      <div className='relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10'>
        <div className='mb-10 max-w-2xl'>
          <p className='text-[10px] font-bold uppercase tracking-[0.2em] text-secondary'>
            Mais perto da nossa gente
          </p>
          <h2 className='mt-3 font-display text-3xl leading-tight text-primary sm:text-4xl lg:text-5xl'>
            A cidade que a gente vive. A história que a gente conta.
          </h2>
          <p className='mt-4 max-w-xl text-sm leading-7 text-base-content/60'>
            Dois espaços para conhecer melhor São Francisco do Conde e estar
            mais conectado com o que acontece por aqui.
          </p>
        </div>

        <div className='grid gap-4 lg:grid-cols-2'>
          <article className='group relative flex min-h-[360px] flex-col overflow-hidden rounded-3xl bg-[#173F38] p-7 text-white sm:p-9'>
            <div className='pointer-events-none absolute -right-16 -top-16 size-64 rounded-full border border-white/10 transition duration-500 group-hover:scale-110' />
            <div className='pointer-events-none absolute -right-7 top-0 size-44 rounded-full border border-white/10' />

            <div className='relative flex items-center justify-between'>
              <span className='flex size-12 items-center justify-center rounded-2xl bg-white/10 text-[#D8B879]'>
                <BookOpenText size={23} />
              </span>
              <span className='text-[10px] font-bold uppercase tracking-[0.18em] text-[#D8B879]'>
                Blog SFC
              </span>
            </div>

            <div className='relative mt-12 max-w-md'>
              <p className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#D8B879]'>
                Memória, cultura e atualidade
              </p>
              <h3 className='mt-3 font-display text-3xl leading-tight sm:text-4xl'>
                Histórias e ideias que ajudam a contar quem somos.
              </h3>
              <p className='mt-4 max-w-sm text-sm leading-7 text-white/65'>
                Leia sobre a nossa terra, conheça personagens, acompanhe
                acontecimentos e descubra outros olhares sobre São Francisco.
              </p>
            </div>

            <div className='relative mt-auto pt-8'>
              <Link
                href='/blog'
                className='inline-flex items-center gap-3 rounded-full bg-[#D8B879] px-5 py-3 text-sm font-bold text-[#173F38] transition hover:bg-white'
              >
                Conhecer o blog
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </article>

          <article className='group relative flex min-h-[360px] flex-col overflow-hidden rounded-3xl border border-[#173F38]/10 bg-[#E6DDCC] p-7 text-[#173F38] sm:p-9'>
            <div className='pointer-events-none absolute -bottom-24 -right-16 size-72 rounded-full border border-[#173F38]/10 transition duration-500 group-hover:scale-110' />
            <div className='pointer-events-none absolute -bottom-12 -right-4 size-48 rounded-full border border-[#173F38]/10' />

            <div className='relative flex items-center justify-between'>
              <span className='flex size-12 items-center justify-center rounded-2xl bg-[#173F38]/10 text-[#173F38]'>
                <Compass size={23} />
              </span>
              <span className='text-[10px] font-bold uppercase tracking-[0.18em] text-[#876326]'>
                Guia do Morador
              </span>
            </div>

            <div className='relative mt-12 max-w-md'>
              <p className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#876326]'>
                Informação para o cotidiano
              </p>
              <h3 className='mt-3 font-display text-3xl leading-tight sm:text-4xl'>
                O que você precisa, mais perto de você.
              </h3>
              <p className='mt-4 max-w-sm text-sm leading-7 text-[#173F38]/65'>
                Encontre oportunidades, cursos, serviços, transporte,
                contatos úteis e informações para facilitar a sua rotina.
              </p>
            </div>

            <div className='relative mt-auto flex flex-wrap items-center gap-4 pt-8'>
              <Link
                href='/guia-do-morador'
                className='inline-flex items-center gap-3 rounded-full bg-[#173F38] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#244A40]'
              >
                Acessar o guia
                <ArrowUpRight size={17} />
              </Link>
              <span className='hidden items-center gap-2 text-xs font-medium text-[#173F38]/55 sm:inline-flex'>
                <Search size={14} />
                Buscar informações
              </span>
            </div>
          </article>
        </div>

        <div className='mt-7 flex items-center justify-center gap-2 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-[#173F38]/40'>
          <MapPinned size={14} />
          SFC — A Joia do Recôncavo
        </div>
      </div>
    </section>
  )
}
