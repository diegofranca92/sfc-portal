import type { Metadata } from 'next'

import AttractionManager from '@/components/admin/attractions/attraction-manager'
import { requireAdminPermission } from '@/lib/auth/authorization'

export const metadata: Metadata = {
  title: 'Turismo | Painel administrativo',
  description: 'Gerenciamento dos pontos turísticos de São Francisco do Conde.'
}

export default async function AttractionsAdminPage() {
  await requireAdminPermission('site.attractions.view')

  return (
    <div className='space-y-6'>
      <div>
        <div className='breadcrumbs text-sm'>
          <ul>
            <li>
              <span className='text-base-content/60'>
                Painel administrativo
              </span>
            </li>
            <li>
              <span className='font-medium'>Turismo</span>
            </li>
          </ul>
        </div>

        <div className='mt-3'>
          <h1 className='text-2xl font-bold tracking-tight'>Turismo</h1>

          <p className='mt-1 text-sm text-base-content/60'>
            Cadastre e gerencie os pontos turísticos de São Francisco do Conde.
          </p>
        </div>
      </div>

      <AttractionManager />
    </div>
  )
}
