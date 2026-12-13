import {
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  MapPin,
  Navigation
} from 'lucide-react'
import Link from 'next/link'

import type { PortalContent } from '@/lib/data/portal-content'
import { ContentCard } from './content-card'
import { ContentGallery } from './content-gallery'

interface ContentDetailProps {
  item: PortalContent
  relatedItems: PortalContent[]
  basePath: string
  sectionLabel: string
}

export function ContentDetail({
  item,
  relatedItems,
  basePath,
  sectionLabel
}: ContentDetailProps) {
  return (
    <>
      {/* Hero do conteúdo */}
      <section className='relative isolate flex min-h-[440px] items-end overflow-hidden bg-[#173F38] sm:min-h-[540px]'>
        {item.coverImage && (
          <div
            className='absolute inset-0 -z-20 bg-cover bg-center'
            style={{
              backgroundImage: `url('${item.coverImage}')`
            }}
          />
        )}

        <div className='absolute inset-0 -z-10 bg-gradient-to-t from-[#102E29] via-[#102E29]/55 to-[#102E29]/10' />

        <div className='mx-auto w-full max-w-[1280px] px-5 pb-12 pt-28 sm:px-8 sm:pb-16 lg:px-10'>
          <nav
            aria-label='Trilha de navegação'
            className='mb-9 flex flex-wrap items-center gap-2 text-xs text-white/60'>
            <Link href='/' className='transition-colors hover:text-white'>
              Início
            </Link>

            <span aria-hidden='true'>/</span>

            <Link
              href={basePath}
              className='transition-colors hover:text-white'>
              {sectionLabel}
            </Link>

            <span aria-hidden='true'>/</span>

            <span className='break-words text-white'>{item.title}</span>
          </nav>

          <span className='inline-flex max-w-full rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm'>
            {item.categoryLabel}
          </span>

          <h1 className='mt-5 max-w-4xl break-words font-display text-4xl leading-[1.05] text-white sm:text-6xl lg:text-7xl'>
            {item.title}
          </h1>

          {item.excerpt && (
            <p className='mt-5 max-w-2xl text-sm leading-7 text-white/75 sm:text-base'>
              {item.excerpt}
            </p>
          )}
        </div>
      </section>

      {/* Conteúdo */}
      <section className='bg-[#F9F6F0] py-16 sm:py-20'>
        <div className='mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10'>
          <div className='flex min-w-0 flex-col gap-14 lg:flex-row lg:items-start lg:gap-20'>
            {/* Texto principal */}
            <article className='min-w-0 flex-1'>
              <Link
                href={basePath}
                className='mb-10 inline-flex items-center gap-2 text-xs font-semibold text-[#173F38] transition-colors hover:text-[#A75A42]'>
                <ArrowLeft size={15} />
                Voltar para {sectionLabel.toLocaleLowerCase('pt-BR')}
              </Link>

              <div className='max-w-3xl'>
                <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#173F38]'>
                  Conheça mais
                </span>

                <h2 className='mt-4 break-words font-display text-3xl leading-tight text-[#292A26] sm:text-4xl'>
                  Sobre {item.title}
                </h2>

                {item.description && (
                  <div className='mt-7 whitespace-pre-line break-words text-sm leading-8 text-[#292A26]/75 sm:text-base'>
                    {item.description}
                  </div>
                )}
              </div>

              {/* Galeria cadastrada no painel administrativo */}
              {item.gallery.length > 0 && (
                <ContentGallery
                  images={[
                    {
                      src: item.coverImage,
                      alt: item.title,
                      caption: `Imagem de capa: ${item.title}`
                    },
                    ...item.gallery.filter(
                      image => image.src !== item.coverImage
                    )
                  ]}
                />
              )}
            </article>

            {/* Informações laterais */}
            <aside className='w-full min-w-0 shrink-0 lg:sticky lg:top-28 lg:w-[340px]'>
              <div className='border border-[#173F38]/15 bg-white p-6 sm:p-8'>
                <h2 className='font-display text-2xl text-[#173F38]'>
                  Informações
                </h2>

                <div className='mt-7 space-y-6'>
                  {item.location && (
                    <div className='flex min-w-0 gap-3'>
                      <MapPin
                        size={19}
                        className='mt-0.5 shrink-0 text-[#C49A50]'
                      />

                      <div className='min-w-0'>
                        <h3 className='text-xs font-bold text-[#292A26]'>
                          Localização
                        </h3>

                        <p className='mt-2 break-words text-sm leading-6 text-[#292A26]/60'>
                          {item.address || item.location}
                        </p>
                      </div>
                    </div>
                  )}

                  {item.visitingInformation && (
                    <div className='flex min-w-0 gap-3'>
                      <Clock3
                        size={19}
                        className='mt-0.5 shrink-0 text-[#C49A50]'
                      />

                      <div className='min-w-0'>
                        <h3 className='text-xs font-bold text-[#292A26]'>
                          Visitação
                        </h3>

                        <p className='mt-2 break-words text-sm leading-6 text-[#292A26]/60'>
                          {item.visitingInformation}
                        </p>
                      </div>
                    </div>
                  )}

                  {item.howToGetThere && (
                    <div className='flex min-w-0 gap-3'>
                      <Navigation
                        size={19}
                        className='mt-0.5 shrink-0 text-[#C49A50]'
                      />

                      <div className='min-w-0'>
                        <h3 className='text-xs font-bold text-[#292A26]'>
                          Como chegar
                        </h3>

                        <p className='mt-2 break-words text-sm leading-6 text-[#292A26]/60'>
                          {item.howToGetThere}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className='mt-8 border-t border-[#173F38]/10 pt-6'>
                  <p className='text-xs leading-6 text-[#292A26]/55'>
                    Confirme previamente as condições de acesso e visitação com
                    fontes locais.
                  </p>

                  <Link
                    href={basePath}
                    className='mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[#173F38] transition-colors hover:text-[#A75A42]'>
                    Explorar mais
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* Conteúdos relacionados */}
          {relatedItems.length > 0 && (
            <section className='mt-24 border-t border-[#173F38]/15 pt-14'>
              <div className='mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
                <div>
                  <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#173F38]'>
                    Continue explorando
                  </span>

                  <h2 className='mt-3 font-display text-3xl text-[#292A26] sm:text-4xl'>
                    Conteúdos relacionados
                  </h2>
                </div>

                <Link
                  href={basePath}
                  className='inline-flex items-center gap-2 text-xs font-bold text-[#173F38] transition-colors hover:text-[#A75A42]'>
                  Ver todos
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className='grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3'>
                {relatedItems.map(related => (
                  <ContentCard
                    key={related.id}
                    item={related}
                    basePath={basePath}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </section>
    </>
  )
}
