import type { LucideIcon } from 'lucide-react'
import {
  CalendarDays,
  Compass,
  FileText,
  Image,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
  Users
} from 'lucide-react'
import Link from 'next/link'
import { connection } from 'next/server'
import { Suspense } from 'react'

import { LogoutButton } from '@/components/admin/logout-button'
import { hasPermission } from '@/lib/auth/permissions'
import { requireAdminSession } from '@/lib/auth/session'

interface NavigationItem {
  label: string
  href: string
  icon: LucideIcon
  visible: boolean
}

function AdminLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-base-200">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  )
}

async function ProtectedAdminContent({
  children
}: {
  children: React.ReactNode
}) {
  await connection()

  const admin = await requireAdminSession()

  const canAccessGuide =
    hasPermission(admin, 'guide.services.view') ||
    hasPermission(admin, 'guide.services.create') ||
    hasPermission(admin, 'guide.transport.view') ||
    hasPermission(admin, 'guide.transport.create') ||
    hasPermission(admin, 'guide.sources.view') ||
    hasPermission(admin, 'guide.sources.create') ||
    hasPermission(admin, 'guide.alerts.view') ||
    hasPermission(admin, 'guide.alerts.create') ||
    hasPermission(admin, 'guide.categories.view') ||
    hasPermission(admin, 'guide.categories.create')

  const navigation: NavigationItem[] = [
    {
      label: 'Visão geral',
      href: '/admin',
      icon: LayoutDashboard,
      visible: hasPermission(admin, 'dashboard.view')
    },
    {
      label: 'Banners',
      href: '/admin/banners',
      icon: Image,
      visible:
        hasPermission(admin, 'site.banners.view') ||
        hasPermission(admin, 'site.banners.create')
    },
    {
      label: 'Turismo',
      href: '/admin/attractions',
      icon: MapPin,
      visible:
        hasPermission(admin, 'site.attractions.view') ||
        hasPermission(admin, 'site.attractions.create')
    },
    {
      label: 'Grupos culturais',
      href: '/admin/cultural-groups',
      icon: Users,
      visible:
        hasPermission(admin, 'site.culturalGroups.view') ||
        hasPermission(admin, 'site.culturalGroups.create')
    },
    {
      label: 'Eventos',
      href: '/admin/events',
      icon: CalendarDays,
      visible:
        hasPermission(admin, 'site.events.view') ||
        hasPermission(admin, 'site.events.create')
    },
    {
      label: 'Artigos do blog',
      href: '/admin/blog',
      icon: FileText,
      visible:
        hasPermission(admin, 'blog.articles.view') ||
        hasPermission(admin, 'blog.articles.create')
    },
    {
      label: 'Guia do Morador',
      href: '/admin/guia-do-morador',
      icon: Compass,
      visible: canAccessGuide
    },
    {
      label: 'Usuários e permissões',
      href: '/admin/users',
      icon: ShieldCheck,
      visible: hasPermission(admin, 'users.view')
    }
  ]

  const visibleNavigation = navigation.filter(item => item.visible)

  return (
    <div className="min-h-screen bg-base-200">
      <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100">
        <div className="mx-auto flex min-h-[68px] max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/admin" className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-content">
              SFC
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-base-content">
                SFC Admin
              </p>
              <p className="hidden truncate text-xs text-base-content/60 sm:block">
                Portal de Cultura e Turismo
              </p>
            </div>
          </Link>

          <div className="flex min-w-0 items-center gap-3">
            <div className="hidden min-w-0 text-right sm:block">
              <p className="truncate text-sm font-semibold text-base-content">
                {admin.name}
              </p>
              <p className="truncate text-xs text-base-content/60">
                {admin.email}
              </p>
            </div>

            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        <aside className="hidden w-64 shrink-0 border-r border-base-300 bg-base-100 lg:block">
          <div className="sticky top-[68px] flex max-h-[calc(100vh-68px)] flex-col overflow-y-auto p-4">
            <div className="mb-5 px-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-base-content/40">
                Área administrativa
              </p>
            </div>

            <nav className="flex-1 space-y-1">
              {visibleNavigation.map(item => {
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-base-content/70 transition hover:bg-base-200 hover:text-base-content"
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </Link>
                )
              })}

              {admin.isOwner && (
                <Link
                  href="/admin/importacao"
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-base-content/70 transition hover:bg-base-200 hover:text-base-content"
                >
                  <FileText size={18} />
                  <span>Importação de dados</span>
                </Link>
              )}
            </nav>

            <div className="mt-6 rounded-xl border border-base-300 bg-base-200/60 p-3">
              <p className="text-xs font-semibold text-base-content">
                Perfil de acesso
              </p>
              <p className="mt-1 text-sm capitalize text-base-content/65">
                {admin.profileType}
              </p>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden">
              {visibleNavigation.map(item => {
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex shrink-0 items-center gap-2 rounded-xl border border-base-300 bg-base-100 px-3 py-2 text-sm font-medium text-base-content/75"
                  >
                    <Icon size={16} />
                    {item.label}
                  </Link>
                )
              })}

              {admin.isOwner && (
                <Link
                  href="/admin/importacao"
                  className="flex shrink-0 items-center gap-2 rounded-xl border border-base-300 bg-base-100 px-3 py-2 text-sm font-medium text-base-content/75"
                >
                  <FileText size={16} />
                  Importação
                </Link>
              )}
            </div>

            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default function ProtectedAdminLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <ProtectedAdminContent>{children}</ProtectedAdminContent>
    </Suspense>
  )
}