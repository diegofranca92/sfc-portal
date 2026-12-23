import { EventManager } from '@/components/admin/events/event-manager'
import { requireAdminPermission } from '@/lib/auth/authorization'
import { CalendarDays } from 'lucide-react'

export const metadata = {
  title: 'Eventos | Administração SFC'
}

export default async function EventsAdminPage() {
  await requireAdminPermission('site.events.view')

  return (
    <div className='space-y-6'>
      <div>
        <div className='mb-2 flex items-center gap-2 text-primary'>
          <CalendarDays size={20} />
          <span className='text-sm font-semibold'>Conteúdo do portal</span>
        </div>

        <h1 className='text-2xl font-bold'>Eventos</h1>

        <p className='mt-1 text-sm text-base-content/60'>
          Cadastre eventos, organize suas ocorrências e gerencie a publicação na
          agenda do portal.
        </p>
      </div>

      <EventManager />
    </div>
  )
}
