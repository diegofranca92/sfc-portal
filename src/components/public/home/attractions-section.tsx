import { ArrowUpRight, MapPin } from 'lucide-react'
import Link from 'next/link'

import { getTourismContents } from '@/lib/data/portal-content'
import { ContentCarousel } from './content-carousel'

export async function AttractionsSection() {
  const attractions = await getTourismContents()

  if (attractions.length === 0) return null

  return (
    <section
      id='turismo'
      className='overflow-hidden bg-base-100 py-16 sm:py-20 lg:py-24'>
      <div className='mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10'>
        <div className='mb-10 flex min-w-0 flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
          <div className='min-w-0 max-w-2xl'>
            <span className='mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary'>
              <span className='h-px w-7 bg-primary' />
              Descubra São Francisco do Conde
            </span>

            <h2 className='text-3xl font-bold tracking-tight text-base-content sm:text-4xl lg:text-5xl'>
              Lugares que contam histórias
            </h2>

            <p className='mt-4 max-w-xl text-base leading-relaxed text-base-content/65'>
              Das paisagens naturais ao patrimônio histórico, descubra lugares
              que revelam a beleza e a identidade do nosso município.
            </p>
          </div>

          <Link
            href='/turismo'
            className='btn btn-outline btn-primary btn-sm w-fit shrink-0'>
            Conhecer todos os atrativos
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <ContentCarousel label='Atrativos turísticos de São Francisco do Conde'>
          {attractions.map((attraction, index) => (
            <Link
              key={attraction.id}
              href={`/turismo/${attraction.slug}`}
              className='group block h-full min-w-0'>
              <article className='flex h-full min-w-0 flex-col'>
                <div className='relative aspect-[4/5] overflow-hidden rounded-box bg-base-200'>
                  {attraction.coverImage ? (
                    <img
                      src={attraction.coverImage}
                      alt={attraction.title}
                      loading='lazy'
                      className='h-full w-full object-cover transition-transform duration-700 group-hover:scale-105'
                    />
                  ) : (
                    <div className='flex h-full items-center justify-center text-base-content/40'>
                      Imagem indisponível
                    </div>
                  )}

                  <div className='absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent' />

                  <span className='badge badge-primary absolute left-4 top-4 max-w-[calc(100%-2rem)] truncate'>
                    {attraction.categoryLabel}
                  </span>

                  <span className='absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-base-100 text-base-content transition-colors group-hover:bg-primary group-hover:text-primary-content'>
                    <ArrowUpRight size={20} />
                  </span>

                  <span className='absolute bottom-4 left-4 text-sm font-medium text-white/75'>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <div className='flex min-w-0 flex-1 flex-col pt-5'>
                  <h3 className='break-words text-xl font-bold text-base-content transition-colors group-hover:text-primary'>
                    {attraction.title}
                  </h3>

                  {attraction.location && (
                    <p className='mt-2 flex min-w-0 items-start gap-2 text-sm text-base-content/55'>
                      <MapPin size={15} className='mt-0.5 shrink-0' />
                      <span className='min-w-0 break-words'>
                        {attraction.location}
                      </span>
                    </p>
                  )}

                  {attraction.excerpt && (
                    <p className='mt-3 line-clamp-3 text-sm leading-relaxed text-base-content/65'>
                      {attraction.excerpt}
                    </p>
                  )}
                </div>
              </article>
            </Link>
          ))}
        </ContentCarousel>
      </div>
    </section>
  )
}
