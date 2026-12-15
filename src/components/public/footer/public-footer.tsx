import { ArrowUp, MapPin } from 'lucide-react'
import Link from 'next/link'

import { PUBLIC_NAVIGATION, SITE_CONFIG } from '@/lib/constants/site'
import { CopyrightYear } from './copyright-year'

export function PublicFooter() {
  return (
    <footer className='bg-primary text-primary-content'>
      <div className='mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10'>
        {/* Área principal */}
        <div className='flex flex-col gap-12 py-14 md:flex-row md:justify-between md:py-20'>
          {/* Identidade */}
          <div className='max-w-md'>
            <Link href='/' className='inline-flex flex-col'>
              <span className='font-display text-5xl leading-none tracking-tight'>
                SFC<span className='text-accent'>.</span>
              </span>

              <span className='mt-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-primary-content/65'>
                A Joia do Recôncavo
              </span>
            </Link>

            <p className='mt-7 max-w-sm text-sm leading-7 text-primary-content/75'>
              Um convite para conhecer a história, a cultura, os patrimônios e
              as experiências de São Francisco do Conde, no coração do Recôncavo
              Baiano.
            </p>

            <div className='mt-6 flex items-center gap-2 text-sm text-primary-content/70'>
              <MapPin size={16} className='shrink-0 text-accent' />
              <span>{SITE_CONFIG.location}</span>
            </div>
          </div>

          {/* Navegação */}
          <div className='flex flex-wrap gap-12 sm:gap-20'>
            <div>
              <h2 className='mb-5 text-xs font-bold uppercase tracking-[0.18em] text-accent'>
                Explore
              </h2>

              <nav aria-label='Links do rodapé' className='flex flex-col gap-3'>
                {PUBLIC_NAVIGATION.map(item => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className='w-fit text-sm text-primary-content/75 transition-colors hover:text-accent'>
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div>
              <h2 className='mb-5 text-xs font-bold uppercase tracking-[0.18em] text-accent'>
                Descubra
              </h2>

              <nav className='flex flex-col gap-3'>
                <Link
                  href='/turismo'
                  className='w-fit text-sm text-primary-content/75 transition-colors hover:text-accent'>
                  Atrativos turísticos
                </Link>

                <Link
                  href='/cultura'
                  className='w-fit text-sm text-primary-content/75 transition-colors hover:text-accent'>
                  Cultura e tradições
                </Link>

                <Link
                  href='/eventos'
                  className='w-fit text-sm text-primary-content/75 transition-colors hover:text-accent'>
                  Agenda cultural
                </Link>

                <Link
                  href='/historia'
                  className='w-fit text-sm text-primary-content/75 transition-colors hover:text-accent'>
                  Memória e patrimônio
                </Link>
              </nav>
            </div>
          </div>
        </div>

        {/* Faixa inferior */}
        <div className='flex flex-col gap-5 border-t border-primary-content/15 py-6 lg:flex-row lg:items-center lg:justify-between'>
          <p className='text-xs leading-6 text-primary-content/55'>
            © <CopyrightYear /> {SITE_CONFIG.name}. Todos os direitos
            reservados.
          </p>

          <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <nav
              aria-label='Informações legais e privacidade'
              className='flex flex-wrap items-center gap-x-5 gap-y-3'>
              <Link
                href='/privacidade'
                className='text-xs text-primary-content/65 transition-colors hover:text-accent'>
                Política de Privacidade
              </Link>

              <button
                type='button'
                onClick={() => {
                  window.dispatchEvent(new Event('sfc:open-cookie-preferences'))
                }}
                className='text-xs text-primary-content/65 transition-colors hover:text-accent'>
                Preferências de Cookies
              </button>
            </nav>

            <div className='flex items-center justify-between gap-5'>
              <span className='text-xs text-primary-content/55'>
                Recôncavo Baiano · Bahia · Brasil
              </span>

              <a
                href='#top'
                aria-label='Voltar ao topo'
                className='flex size-9 shrink-0 items-center justify-center rounded-full border border-primary-content/20 transition-colors hover:border-accent hover:bg-accent hover:text-base-content'>
                <ArrowUp size={16} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
