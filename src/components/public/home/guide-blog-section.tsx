import {
  ArrowUpRight,
  BookOpen,
  Compass,
  MapPinned,
  Newspaper,
  Search
} from 'lucide-react'
import Link from 'next/link'

export function GuideBlogSection() {
  return (
    <section className='relative overflow-hidden bg-[#F3EDE1]'>
      <div className='pointer-events-none absolute -right-32 -top-40 size-[480px] rounded-full border border-[#173F38]/[0.07]' />

      <div className='relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24'>
        <div className='mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end'>
          <div className='max-w-2xl'>
            <p className='text-[10px] font-bold uppercase tracking-[0.22em] text-[#98733A]'>
              Muito além de conhecer a cidade
            </p>

            <h2 className='mt-3 font-display text-3xl leading-tight text-[#173F38] sm:text-4xl lg:text-5xl'>
              Informação para viver
              <span className='block text-[#98733A]'>
                São Francisco do Conde.
              </span>
            </h2>
          </div>

          <p className='max-w-sm text-sm leading-7 text-[#292A26]/60'>
            Um portal para descobrir o que acontece, conhecer nossas histórias e
            encontrar informações que fazem diferença no cotidiano.
          </p>
        </div>

        <div className='grid gap-4 lg:grid-cols-[1.05fr_0.95fr]'>
          {/* Blog */}
          <Link
            href='/blog'
            className='group relative flex min-h-[350px] flex-col justify-between overflow-hidden rounded-3xl bg-[#173F38] p-7 text-white transition hover:shadow-xl sm:min-h-[390px] sm:p-9'>
            <div className='pointer-events-none absolute -right-14 -top-16 size-64 rounded-full border border-white/10 transition duration-700 group-hover:scale-110' />
            <div className='pointer-events-none absolute -bottom-24 right-12 size-64 rounded-full bg-[#C49A50]/10 blur-3xl' />

            <div className='relative flex items-start justify-between gap-4'>
              <span className='flex size-12 items-center justify-center rounded-2xl bg-white/10 text-[#D8B879]'>
                <BookOpen size={23} />
              </span>

              <span className='flex size-10 items-center justify-center rounded-full border border-white/20 transition group-hover:border-[#D8B879] group-hover:bg-[#D8B879] group-hover:text-[#173F38]'>
                <ArrowUpRight size={18} />
              </span>
            </div>

            <div className='relative mt-12 max-w-lg'>
              <p className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#D8B879]'>
                Histórias, cultura e atualidades
              </p>

              <h3 className='mt-3 font-display text-3xl leading-tight sm:text-4xl'>
                Nossa cidade tem muita história para contar.
              </h3>

              <p className='mt-4 max-w-md text-sm leading-7 text-white/65'>
                Acompanhe reportagens, histórias, personagens, cultura e tudo
                aquilo que movimenta São Francisco do Conde.
              </p>

              <span className='mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#D8B879]'>
                Conhecer o Blog
                <ArrowUpRight
                  size={17}
                  className='transition group-hover:translate-x-1 group-hover:-translate-y-1'
                />
              </span>
            </div>
          </Link>

          {/* Guia do Morador */}
          <Link
            href='/guia-do-morador'
            className='group relative flex min-h-[350px] flex-col justify-between overflow-hidden rounded-3xl border border-[#173F38]/10 bg-[#E5DCCB] p-7 text-[#173F38] transition hover:shadow-xl sm:min-h-[390px] sm:p-9'>
            <div className='pointer-events-none absolute -bottom-24 -right-16 size-72 rounded-full border border-[#173F38]/10 transition duration-700 group-hover:scale-110' />
            <div className='pointer-events-none absolute right-10 top-20 hidden opacity-[0.08] sm:block'>
              <MapPinned size={150} strokeWidth={0.8} />
            </div>

            <div className='relative flex items-start justify-between gap-4'>
              <span className='flex size-12 items-center justify-center rounded-2xl bg-[#173F38] text-[#D8B879]'>
                <Compass size={23} />
              </span>

              <span className='flex size-10 items-center justify-center rounded-full border border-[#173F38]/20 transition group-hover:border-[#173F38] group-hover:bg-[#173F38] group-hover:text-white'>
                <ArrowUpRight size={18} />
              </span>
            </div>

            <div className='relative mt-12 max-w-lg'>
              <p className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#98733A]'>
                Um espaço para quem vive aqui
              </p>

              <h3 className='mt-3 font-display text-3xl leading-tight sm:text-4xl'>
                A cidade é nossa. A informação também.
              </h3>

              <p className='mt-4 max-w-md text-sm leading-7 text-[#292A26]/65'>
                Encontre oportunidades, cursos, serviços, transporte, contatos
                importantes e informações úteis para o seu dia a dia.
              </p>

              <span className='mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#173F38]'>
                Acessar Guia do Morador
                <ArrowUpRight
                  size={17}
                  className='transition group-hover:translate-x-1 group-hover:-translate-y-1'
                />
              </span>
            </div>
          </Link>
        </div>

        <div className='mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-[#173F38]/10 pt-6 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#173F38]/45'>
          <span className='inline-flex items-center gap-2'>
            <Newspaper size={14} />
            Informação e conhecimento
          </span>
          <span className='hidden h-1 w-1 rounded-full bg-[#C49A50] sm:block' />
          <span className='inline-flex items-center gap-2'>
            <Search size={14} />
            Utilidade para o cotidiano
          </span>
        </div>
      </div>
    </section>
  )
}
