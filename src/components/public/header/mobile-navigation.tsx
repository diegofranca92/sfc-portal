
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  Menu,
  X
} from 'lucide-react'

import { PUBLIC_NAVIGATION } from '@/lib/constants/site'
import { cn } from '@/lib/utils'

const NAVIGATION = [
  ...PUBLIC_NAVIGATION.filter(item => item.href !== '/blog'),
  { label: 'Blog', href: '/blog' }
]

const FEATURED_ITEMS: Record<
  string,
  { icon: typeof BookOpen; description: string }
> = {
  '/blog': {
    icon: BookOpen,
    description: 'Histórias, notícias e conteúdos'
  },
  '/guia-do-morador': {
    icon: Compass,
    description: 'Serviços, oportunidades e informações úteis'
  }
}

export function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false)

  function closeMenu() {
    setIsOpen(false)
  }

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  return (
    <>
      <button
        type="button"
        aria-label={isOpen ? 'Fechar menu' : 'Abrir menu'}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        onClick={() => setIsOpen(current => !current)}
        className={cn(
          'btn btn-square border-0 lg:hidden',
          isOpen
            ? 'bg-primary text-primary-content hover:bg-secondary'
            : 'bg-transparent text-primary hover:bg-primary/10'
        )}
      >
        {isOpen ? (
          <X size={23} strokeWidth={1.8} />
        ) : (
          <Menu size={23} strokeWidth={1.8} />
        )}
      </button>

      {isOpen && (
        <div
          id="mobile-navigation"
          className="fixed inset-x-0 bottom-0 top-[72px] z-[60] flex flex-col overflow-y-auto bg-[#F9F6F0] text-[#292A26] shadow-[0_20px_40px_rgba(0,0,0,0.15)] lg:hidden"
        >
          <div className="mx-auto flex min-h-full w-full max-w-[1280px] flex-1 flex-col px-6 pb-8 pt-8 sm:px-8">
            <div className="mb-7">
              <span className="inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#173F38]/65">
                <span className="h-px w-7 bg-[#C49A50]" />
                Explore o território
              </span>

              <p className="mt-3 font-display text-2xl text-[#173F38]">
                São Francisco do Conde
              </p>
            </div>

            <nav aria-label="Navegação mobile" className="flex flex-col gap-1">
              {NAVIGATION.map((item, index) => {
                const featured = FEATURED_ITEMS[item.href]
                const Icon = featured?.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMenu}
                    className={cn(
                      'group flex min-h-[64px] items-center justify-between border-b py-4 transition-colors',
                      featured
                        ? 'my-1 rounded-xl border border-[#173F38]/10 bg-[#173F38]/[0.045] px-3'
                        : 'border-[#173F38]/15'
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-4">
                      <span className="w-5 shrink-0 text-[10px] font-semibold text-[#A75A42]">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <span className="min-w-0">
                        <span
                          className={cn(
                            'flex items-center gap-2 font-display text-2xl',
                            featured
                              ? 'font-semibold text-[#173F38]'
                              : 'text-[#292A26]'
                          )}
                        >
                          {Icon && (
                            <Icon
                              size={18}
                              className="shrink-0 text-[#A77E3C]"
                            />
                          )}
                          {item.label}
                        </span>

                        {featured && (
                          <span className="mt-1 block text-[11px] text-[#173F38]/60">
                            {featured.description}
                          </span>
                        )}
                      </span>
                    </span>

                    <ArrowUpRight
                      size={19}
                      className="shrink-0 text-[#173F38]/45 transition-all group-hover:translate-x-0.5 group-hover:text-[#173F38]"
                    />
                  </Link>
                )
              })}
            </nav>

            <div className="mt-auto border-t border-[#173F38]/15 pt-7">
              <p className="font-display text-xl text-[#173F38]">
                SFC<span className="text-[#C49A50]">.</span>
              </p>

              <p className="mt-2 max-w-xs text-sm leading-6 text-[#292A26]/65">
                História, cultura e experiências no coração do Recôncavo Baiano.
              </p>

              <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#173F38]/50">
                Bahia · Brasil
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
