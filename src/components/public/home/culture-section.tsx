import { ArrowUpRight, MapPin } from 'lucide-react'
import Link from 'next/link'

import { getCultureContents } from '@/lib/data/portal-content'
import { ContentCarousel } from './content-carousel'

export async function CultureSection() {
  const culture = await getCultureContents()
  const groups = culture.slice(0, 9)

  if (!groups.length) return null

  return (
    <section
      id='cultura'
      className='overflow-hidden bg-base-200 py-16 sm:py-20 lg:py-24'>
      <div className='mx-auto max-w-7xl px-5 sm:px-8 lg:px-10'>
        <div className='mb-10 max-w-3xl'>
          <span className='mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary'>
            <span className='h-px w-7 bg-primary' />
            Cultura e identidade
          </span>

          <h2 className='text-3xl font-bold tracking-tight text-base-content sm:text-4xl lg:text-5xl'>
            Uma cidade feita de histórias, ritmos e tradições
          </h2>

          <p className='mt-4 max-w-2xl text-base leading-relaxed text-base-content/65'>
            Conheça as manifestações culturais, os grupos e as pessoas que
            mantêm viva a identidade de São Francisco do Conde.
          </p>
        </div>

        <div className='mb-5 flex flex-wrap items-end justify-between gap-4'>
          <div>
            <h3 className='text-xl font-bold text-base-content'>
              Grupos e manifestações
            </h3>

            <p className='mt-1 text-sm text-base-content/60'>
              Expressões culturais do município
            </p>
          </div>

          <Link href='/cultura' className='btn btn-primary btn-sm'>
            Conheça nossa cultura
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <ContentCarousel label='Grupos e manifestações culturais'>
          {groups.map(group => (
            <Link
              key={group.id}
              href={`/cultura/${group.slug}`}
              className='group block h-full min-w-0'>
              <article className='card h-full overflow-hidden border border-base-300 bg-base-100 shadow-sm transition-shadow duration-300 hover:shadow-lg'>
                <figure className='aspect-[16/10] overflow-hidden bg-base-300'>
                  {group.coverImage ? (
                    <img
                      src={group.coverImage}
                      alt={group.title}
                      className='h-full w-full object-cover transition-transform duration-700 group-hover:scale-105'
                    />
                  ) : (
                    <div className='flex h-full w-full items-center justify-center text-sm text-base-content/40'>
                      Imagem indisponível
                    </div>
                  )}
                </figure>

                <div className='card-body min-w-0 gap-3 p-5'>
                  <span className='badge badge-outline badge-primary w-fit max-w-full truncate'>
                    {group.categoryLabel}
                  </span>

                  <h4 className='card-title break-words text-lg'>
                    {group.title}
                  </h4>

                  {group.location && (
                    <p className='flex min-w-0 items-center gap-2 text-xs text-base-content/55'>
                      <MapPin size={14} className='shrink-0' />
                      <span className='break-words'>{group.location}</span>
                    </p>
                  )}

                  {group.excerpt && (
                    <p className='line-clamp-3 text-sm leading-relaxed text-base-content/65'>
                      {group.excerpt}
                    </p>
                  )}

                  <div className='card-actions mt-2 justify-end'>
                    <span className='btn btn-ghost btn-sm text-primary'>
                      Conhecer
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </ContentCarousel>
      </div>
    </section>
  )
}
