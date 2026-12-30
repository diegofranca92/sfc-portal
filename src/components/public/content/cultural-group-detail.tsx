import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  ExternalLink,
  Globe,
  Link2,
  Mail,
  MapPin,
  Music2,
  Phone,
  Users
} from 'lucide-react'

import Link from 'next/link'

import type { CulturalGroupPortalContent } from '@/types/portal-view'

import { ContentGallery } from './content-gallery'

interface CulturalGroupDetailProps {
  item: CulturalGroupPortalContent
  basePath: string
  sectionLabel: string
}

function externalUrl(value?: string): string | undefined {
  if (!value?.trim()) {
    return undefined
  }

  const normalized = value.trim()

  try {
    const url = new URL(
      /^https?:\/\//i.test(normalized) ? normalized : `https://${normalized}`
    )

    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return undefined
    }

    return url.toString()
  } catch {
    return undefined
  }
}

function instagramUrl(value?: string): string | undefined {
  if (!value?.trim()) {
    return undefined
  }

  const normalized = value.trim()

  if (/^https?:\/\//i.test(normalized)) {
    return externalUrl(normalized)
  }

  return externalUrl(
    `https://www.instagram.com/${normalized.replace(/^@/, '')}`
  )
}

function formatPhone(value?: string): string | undefined {
  if (!value?.trim()) {
    return undefined
  }

  return value.replace(/[^\d+]/g, '')
}

export function CulturalGroupDetail({
  item,
  basePath,
  sectionLabel
}: CulturalGroupDetailProps) {
  const contact = item.contact
  const socialLinks = item.socialLinks

  const instagram = instagramUrl(socialLinks?.instagram || contact?.instagram)

  const facebook = externalUrl(socialLinks?.facebook)
  const youtube = externalUrl(socialLinks?.youtube)

  const website = externalUrl(socialLinks?.website || contact?.website)

  const phone = formatPhone(contact?.phone)

  const hasContact =
    Boolean(contact?.name) || Boolean(contact?.phone) || Boolean(contact?.email)

  const socialItems = [
    {
      label: 'Instagram',
      href: instagram
    },
    {
      label: 'Facebook',
      href: facebook
    },
    {
      label: 'YouTube',
      href: youtube
    },
    {
      label: 'Site oficial',
      href: website
    }
  ].filter((social): social is { label: string; href: string } =>
    Boolean(social.href)
  )

  const galleryImages = [
    ...(item.coverImage
      ? [
          {
            src: item.coverImage,
            alt: item.title,
            caption: `Imagem de capa: ${item.title}`
          }
        ]
      : []),
    ...item.gallery.filter(image => image.src && image.src !== item.coverImage)
  ]

  return (
    <>
      {/* Apresentação principal */}
      <section className='relative isolate flex min-h-[440px] items-end overflow-hidden bg-[#173F38] sm:min-h-[540px]'>
        {item.coverImage && (
          <div
            className='absolute inset-0 -z-20 bg-cover bg-center'
            style={{
              backgroundImage: `url('${item.coverImage}')`
            }}
          />
        )}

        <div className='absolute inset-0 -z-10 bg-gradient-to-t from-[#102E29] via-[#102E29]/65 to-[#102E29]/15' />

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

          <span className='inline-flex max-w-full rounded-full border border-[#D8B879]/50 bg-[#D8B879]/15 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#F1D9A5] backdrop-blur-sm'>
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

          {item.neighborhood && (
            <div className='mt-7 inline-flex items-center gap-2 text-sm text-white/80'>
              <MapPin size={16} className='text-[#D8B879]' />
              {item.neighborhood}
            </div>
          )}
        </div>
      </section>

      {/* Conteúdo cultural */}
      <section className='bg-[#F9F6F0] py-16 sm:py-20'>
        <div className='mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10'>
          <Link
            href={basePath}
            className='mb-12 inline-flex items-center gap-2 text-xs font-semibold text-[#173F38] transition-colors hover:text-[#A75A42]'>
            <ArrowLeft size={15} />
            Voltar para {sectionLabel.toLocaleLowerCase('pt-BR')}
          </Link>

          <div className='grid min-w-0 gap-14 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-20'>
            {/* Conteúdo principal */}
            <main className='min-w-0'>
              <div className='max-w-3xl'>
                <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#A75A42]'>
                  Memória, identidade e tradição
                </span>

                <h2 className='mt-4 break-words font-display text-3xl leading-tight text-[#292A26] sm:text-4xl'>
                  Conheça {item.title}
                </h2>

                {item.description && (
                  <div className='mt-7 whitespace-pre-line break-words text-sm leading-8 text-[#292A26]/75 sm:text-base'>
                    {item.description}
                  </div>
                )}
              </div>

              {/* História */}
              {item.history && (
                <section className='mt-14 max-w-3xl border-l-2 border-[#C49A50] pl-6 sm:pl-8'>
                  <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#A75A42]'>
                    Nossa trajetória
                  </span>

                  <h2 className='mt-3 font-display text-2xl text-[#173F38] sm:text-3xl'>
                    História do grupo
                  </h2>

                  <div className='mt-5 whitespace-pre-line break-words text-sm leading-8 text-[#292A26]/75 sm:text-base'>
                    {item.history}
                  </div>
                </section>
              )}

              {/* Atividades */}
              {item.activities && item.activities.length > 0 && (
                <section className='mt-16'>
                  <div className='flex items-center gap-3'>
                    <div className='flex size-11 shrink-0 items-center justify-center rounded-full bg-[#173F38]/10 text-[#173F38]'>
                      <Music2 size={21} />
                    </div>

                    <div>
                      <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#A75A42]'>
                        Expressões culturais
                      </span>

                      <h2 className='mt-1 font-display text-2xl text-[#173F38] sm:text-3xl'>
                        O que fazemos
                      </h2>
                    </div>
                  </div>

                  <div className='mt-7 grid gap-3 sm:grid-cols-2'>
                    {item.activities.map((activity, index) => (
                      <div
                        key={`${activity}-${index}`}
                        className='flex min-w-0 items-start gap-3 border border-[#173F38]/10 bg-white p-5'>
                        <span className='mt-1 size-2 shrink-0 rounded-full bg-[#C49A50]' />

                        <p className='break-words text-sm leading-6 text-[#292A26]/80'>
                          {activity}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Galeria */}
              {galleryImages.length > 0 && (
                <section className='mt-16'>
                  <ContentGallery images={galleryImages} />
                </section>
              )}
            </main>

            {/* Ficha cultural */}
            <aside className='w-full min-w-0 lg:sticky lg:top-28'>
              <div className='border border-[#173F38]/15 bg-white p-6 sm:p-8'>
                <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#A75A42]'>
                  Ficha cultural
                </span>

                <h2 className='mt-3 font-display text-2xl text-[#173F38]'>
                  Informações do grupo
                </h2>

                <div className='mt-8 space-y-7'>
                  {item.neighborhood && (
                    <div className='flex min-w-0 gap-3'>
                      <MapPin
                        size={19}
                        className='mt-0.5 shrink-0 text-[#C49A50]'
                      />

                      <div className='min-w-0'>
                        <h3 className='text-xs font-bold text-[#292A26]'>
                          Comunidade / bairro
                        </h3>

                        <p className='mt-2 break-words text-sm leading-6 text-[#292A26]/65'>
                          {item.neighborhood}
                        </p>
                      </div>
                    </div>
                  )}

                  {item.foundedAt && (
                    <div className='flex min-w-0 gap-3'>
                      <CalendarDays
                        size={19}
                        className='mt-0.5 shrink-0 text-[#C49A50]'
                      />

                      <div className='min-w-0'>
                        <h3 className='text-xs font-bold text-[#292A26]'>
                          Fundação
                        </h3>

                        <p className='mt-2 break-words text-sm leading-6 text-[#292A26]/65'>
                          {item.foundedAt}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className='flex min-w-0 gap-3'>
                    <Users
                      size={19}
                      className='mt-0.5 shrink-0 text-[#C49A50]'
                    />

                    <div className='min-w-0'>
                      <h3 className='text-xs font-bold text-[#292A26]'>
                        Expressão cultural
                      </h3>

                      <p className='mt-2 break-words text-sm leading-6 text-[#292A26]/65'>
                        {item.categoryLabel}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Contato */}
                {hasContact && (
                  <div className='mt-8 border-t border-[#173F38]/10 pt-7'>
                    <h3 className='font-display text-xl text-[#173F38]'>
                      Contato
                    </h3>

                    {contact?.name && (
                      <p className='mt-4 text-sm font-semibold text-[#292A26]'>
                        {contact.name}
                      </p>
                    )}

                    <div className='mt-4 space-y-4'>
                      {contact?.phone && phone && (
                        <a
                          href={`tel:${phone}`}
                          className='flex min-w-0 items-start gap-3 text-sm text-[#292A26]/70 transition-colors hover:text-[#A75A42]'>
                          <Phone
                            size={16}
                            className='mt-0.5 shrink-0 text-[#C49A50]'
                          />

                          <span className='break-all'>{contact.phone}</span>
                        </a>
                      )}

                      {contact?.email && (
                        <a
                          href={`mailto:${contact.email}`}
                          className='flex min-w-0 items-start gap-3 text-sm text-[#292A26]/70 transition-colors hover:text-[#A75A42]'>
                          <Mail
                            size={16}
                            className='mt-0.5 shrink-0 text-[#C49A50]'
                          />

                          <span className='break-all'>{contact.email}</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Redes sociais e site na coluna lateral */}
                {socialItems.length > 0 && (
                  <div className='mt-8 border-t border-[#173F38]/10 pt-7'>
                    <div className='flex items-center gap-2'>
                      <Globe size={17} className='text-[#C49A50]' />

                      <h3 className='font-display text-xl text-[#173F38]'>
                        Redes e site
                      </h3>
                    </div>

                    <p className='mt-2 text-xs leading-6 text-[#292A26]/55'>
                      Acompanhe as atividades e novidades deste grupo cultural.
                    </p>

                    <div className='mt-5 space-y-2'>
                      {socialItems.map(social => (
                        <a
                          key={social.label}
                          href={social.href}
                          target='_blank'
                          rel='noopener noreferrer'
                          aria-label={`${social.label} do grupo`}
                          className='group flex min-w-0 items-center gap-3 border border-[#173F38]/10 bg-[#F9F6F0] px-4 py-3 transition-colors hover:border-[#C49A50] hover:bg-[#F3EDE1]'>
                          <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[#173F38] transition-colors group-hover:text-[#A75A42]'>
                            {social.label === 'Site oficial' ? (
                              <Globe size={17} />
                            ) : (
                              <Link2 size={17} />
                            )}
                          </span>

                          <span className='min-w-0 flex-1 text-sm font-semibold text-[#173F38]'>
                            {social.label}
                          </span>

                          <ExternalLink
                            size={15}
                            className='shrink-0 text-[#C49A50]'
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className='mt-8 border-t border-[#173F38]/10 pt-6'>
                  <p className='text-xs leading-6 text-[#292A26]/55'>
                    Entre em contato para conhecer melhor as atividades e saber
                    como acompanhar ou participar das ações deste grupo
                    cultural.
                  </p>

                  <Link
                    href={basePath}
                    className='mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[#173F38] transition-colors hover:text-[#A75A42]'>
                    Explorar grupos
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
