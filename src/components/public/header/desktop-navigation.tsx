
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, Compass } from 'lucide-react'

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
    description: 'Histórias e novidades'
  },
  '/guia-do-morador': {
    icon: Compass,
    description: 'Informações úteis'
  }
}

export function DesktopNavigation() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navegação principal"
      className="hidden items-center gap-2 xl:flex"
    >
      {NAVIGATION.map(item => {
        const isActive =
          item.href === '/'
            ? pathname === '/'
            : pathname === item.href ||
              pathname.startsWith(`${item.href}/`)

        const featured = FEATURED_ITEMS[item.href]
        const Icon = featured?.icon

        if (featured && Icon) {
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              title={featured.description}
              className={cn(
                'group relative inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition-all',
                isActive
                  ? 'border-primary/25 bg-primary text-primary-content shadow-sm'
                  : 'border-primary/10 bg-primary/[0.045] text-primary hover:border-primary/25 hover:bg-primary/10'
              )}
            >
              <Icon size={15} strokeWidth={2} />

              <span>{item.label}</span>

              {isActive && (
                <span className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent" />
              )}
            </Link>
          )
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'relative whitespace-nowrap px-2.5 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'text-primary'
                : 'text-base-content/65 hover:text-primary'
            )}
          >
            {item.label}

            <span
              className={cn(
                'absolute bottom-0 left-2.5 right-2.5 h-0.5 origin-left rounded-full bg-accent transition-transform',
                isActive ? 'scale-x-100' : 'scale-x-0'
              )}
            />
          </Link>
        )
      })}
    </nav>
  )
}
