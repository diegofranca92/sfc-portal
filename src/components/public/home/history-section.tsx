import { ArrowUpRight, Landmark } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { SectionHeading } from '@/components/public/sections'

export function HistorySection() {
  return (
    <section className='overflow-hidden bg-white py-20 sm:py-28'>
      <div className='mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10'>
        <div className='flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-20'>
          {/* Conteúdo */}
          <div className='min-w-0 flex-1'>
            <SectionHeading
              eyebrow='Memória e patrimônio'
              title='Uma história que faz parte da formação da Bahia.'
              description='São Francisco do Conde guarda marcas de diferentes períodos da história do Recôncavo. Conhecer esse passado também é compreender as pessoas, os territórios e as culturas que construíram o município.'
            />

            <div className='mt-9 flex min-w-0 items-start gap-4 border-l-2 border-[#C49A50] py-2 pl-4 sm:pl-5'>
              <div className='flex size-11 shrink-0 items-center justify-center rounded-full bg-[#173F38]/[0.08]'>
                <Landmark
                  size={22}
                  strokeWidth={1.5}
                  className='text-[#173F38]'
                />
              </div>

              <div className='min-w-0 flex-1'>
                <h3 className='font-display text-lg leading-snug text-[#173F38] sm:text-xl'>
                  Patrimônio, memória e identidade
                </h3>

                <p className='mt-2 text-sm leading-7 text-[#292A26]/65'>
                  Engenhos, edificações históricas, paisagens e memórias
                  comunitárias ajudam a contar a trajetória do território e das
                  pessoas que construíram sua identidade.
                </p>
              </div>
            </div>

            <Link
              href='/historia'
              className='group mt-9 inline-flex items-center gap-3 text-sm font-semibold text-[#173F38]'>
              Conheça nossa história
              <span className='flex size-10 items-center justify-center rounded-full border border-[#173F38]/20 transition-all duration-300 group-hover:border-[#173F38] group-hover:bg-[#173F38] group-hover:text-white'>
                <ArrowUpRight size={18} />
              </span>
            </Link>
          </div>

          {/* Imagem */}
          <div className='relative w-full min-w-0 lg:w-[48%] lg:flex-none'>
            <div className='relative aspect-[5/4] overflow-hidden bg-[#E5DCCB] sm:aspect-[4/3]'>
              <Image
                src='https://upload.wikimedia.org/wikipedia/commons/f/f8/Engenho_Caja%C3%ADba_S%C3%A3o_Francisco_do_Conde_Bahia_2018-0227.jpg'
                alt='Engenho Cajaíba, patrimônio histórico de São Francisco do Conde, Bahia'
                fill
                sizes='(max-width: 1023px) 100vw, 46vw'
                className='object-cover object-center transition-transform duration-700 hover:scale-105'
                unoptimized
              />

              <div className='absolute inset-0 bg-gradient-to-t from-[#173F38]/75 via-[#173F38]/10 to-transparent' />

              {/* Legenda na parte inferior */}
              <div className='absolute bottom-0 left-0 right-0 z-10 p-5 sm:p-7'>
                <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-white/80'>
                  São Francisco do Conde · Bahia
                </span>

                <p className='mt-2 max-w-[90%] font-display text-2xl leading-tight text-white sm:text-3xl'>
                  Memórias que atravessam gerações.
                </p>
              </div>
            </div>

            {/* Ícone decorativo fora da área da legenda */}
            <div className='absolute -right-3 -top-3 z-20 flex size-16 items-center justify-center border-4 border-white bg-[#C49A50] shadow-sm sm:-right-5 sm:-top-5 sm:size-20'>
              <Landmark
                size={32}
                strokeWidth={1.2}
                className='text-[#292A26]'
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
