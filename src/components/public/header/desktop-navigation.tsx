
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { PUBLIC_NAVIGATION } from '@/lib/constants/site'
import { cn } from '@/lib/utils'

const NAVIGATION = [
  ...PUBLIC_NAVIGATION.filter(item => item.href !== '/blog'),
  { label: 'Blog', href: '/blog' }
]

export function DesktopNavigation() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navegação principal"
      className="hidden items-center gap-7 lg:flex"
    >
      {NAVIGATION.map(item => {
        const isActive =
          item.href === '/'
            ? pathname === '/'
            : pathname === item.href ||
              pathname.startsWith(`${item.href}/`)

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'relative py-2 text-sm font-medium transition-colors',
              isActive
                ? 'text-primary'
                : 'text-base-content/65 hover:text-primary'
            )}
          >
            {item.label}

            <span
              className={cn(
                'absolute -bottom-1 left-0 h-0.5 w-full origin-left rounded-full bg-accent transition-transform',
                isActive ? 'scale-x-100' : 'scale-x-0'
              )}
            />
          </Link>
        )
      })}
    </nav>
  )
}
