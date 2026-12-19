import {
  CalendarDays,
  Image,
  LayoutDashboard,
  MapPin,
  Users
} from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

import { LogoutButton } from '@/components/admin/logout-button'
import { requireAdminSession } from '@/lib/auth/session'

function AdminLoading() {
  return (
    <div className='min-h-screen flex items-center justify-center bg-base-200'>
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

  return (
    <div className='min-h-screen bg-base-200'>
      <header className='navbar bg-base-100 border-b border-base-300 px-4 sm:px-8'>
        <div className='flex-1'>
          <Link href='/admin' className='flex flex-col'>
            <span className='font-bold text-lg'>
              SFC <span className='text-primary'>Admin</span>
            </span>

            <span className='text-xs text-base-content/60'>
              Portal de Cultura e Turismo
            </span>
          </Link>
        </div>

        <div className='flex items-center gap-3'>
          <span className='hidden sm:block text-sm text-base-content/60'>
            {admin.email}
          </span>

          <LogoutButton />
        </div>
      </header>

      <div className='flex min-h-[calc(100vh-65px)]'>
        <aside className='hidden md:flex w-64 shrink-0 flex-col bg-base-100 border-r border-base-300 p-5'>
          <p className='text-xs uppercase tracking-wider text-base-content/50 font-semibold mb-4'>
            Gerenciamento
          </p>

          <nav className='space-y-1'>
            <Link href='/admin' className='btn btn-ghost justify-start w-full'>
              <LayoutDashboard size={18} />
              Visão geral
            </Link>

            <Link
              href='/admin/banners'
              className='btn btn-ghost justify-start w-full'>
              <Image size={18} />
              Banners
            </Link>

            <Link
              href='/admin/attractions'
              className='btn btn-ghost justify-start w-full'>
              <MapPin size={18} />
              Turismo
            </Link>

            <Link
              href='/admin/cultural-groups'
              className='btn btn-ghost justify-start w-full'>
              <Users size={18} />
              Grupos culturais
            </Link>

            <Link
              href='/admin/events'
              className='btn btn-ghost justify-start w-full'>
              <CalendarDays size={18} />
              Eventos
            </Link>
            <Link
              href='/admin/importacao'
              className='btn btn-ghost justify-start w-full'>
              Importação
            </Link>
          </nav>
        </aside>

        <main className='flex-1 min-w-0 p-5 sm:p-8'>{children}</main>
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
