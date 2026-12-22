import {
  CalendarDays,
  FileText,
  Image,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
  Users
} from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

import { LogoutButton } from '@/components/admin/logout-button'
import { hasPermission } from '@/lib/auth/permissions'
import { requireAdminSession } from '@/lib/auth/session'

function AdminLoading() {
  return (
    <div className='flex min-h-screen items-center justify-center bg-base-200'>
      <span className='loading loading-spinner loading-lg text-primary' />
    </div>
  )
}

async function ProtectedAdminContent({
  children
}: {
  children: React.ReactNode
}) {
  const admin = await requireAdminSession()

  const navigation = [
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
      visible: hasPermission(admin, 'site.banners.view')
    },
    {
      label: 'Turismo',
      href: '/admin/attractions',
      icon: MapPin,
      visible: hasPermission(admin, 'site.attractions.view')
    },
    {
      label: 'Grupos culturais',
      href: '/admin/cultural-groups',
      icon: Users,
      visible: hasPermission(admin, 'site.culturalGroups.view')
    },
    {
      label: 'Eventos',
      href: '/admin/events',
      icon: CalendarDays,
      visible: hasPermission(admin, 'site.events.view')
    },
    {
      label: 'Blog e artigos',
      href: '/admin/articles',
      icon: FileText,
      visible: hasPermission(admin, 'blog.articles.view')
    },
    {
      label: 'Usuários e permissões',
      href: '/admin/users',
      icon: ShieldCheck,
      visible:
        hasPermission(admin, 'users.view') ||
        hasPermission(admin, 'users.invite') ||
        hasPermission(admin, 'users.managePermissions')
    }
  ]

  return (
    <div className='min-h-screen bg-base-200'>
      <header className='navbar border-b border-base-300 bg-base-100 px-4 sm:px-8'>
        <div className='flex-1'>
          <Link href='/admin' className='flex flex-col'>
            <span className='text-lg font-bold'>
              SFC <span className='text-primary'>Admin</span>
            </span>

            <span className='text-xs text-base-content/60'>
              Portal de Cultura e Turismo
            </span>
          </Link>
        </div>

        <div className='flex items-center gap-3'>
          <div className='hidden text-right sm:block'>
            <p className='text-sm font-medium'>{admin.name || admin.email}</p>
            <p className='text-xs text-base-content/50'>
              {admin.isOwner ? 'Proprietário' : admin.profileType}
            </p>
          </div>

          <LogoutButton />
        </div>
      </header>

      <div className='flex min-h-[calc(100vh-65px)]'>
        <aside className='hidden w-64 shrink-0 flex-col border-r border-base-300 bg-base-100 p-5 md:flex'>
          <p className='mb-4 text-xs font-semibold uppercase tracking-wider text-base-content/50'>
            Gerenciamento
          </p>

          <nav className='space-y-1'>
            {navigation
              .filter(item => item.visible)
              .map(item => {
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className='btn btn-ghost w-full justify-start'>
                    <Icon size={18} />
                    {item.label}
                  </Link>
                )
              })}

            {admin.isOwner && (
              <Link
                href='/admin/importacao'
                className='btn btn-ghost w-full justify-start'>
                Importação
              </Link>
            )}
          </nav>
        </aside>

        <main className='min-w-0 flex-1 p-5 sm:p-8'>{children}</main>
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
