import type { Metadata } from 'next'

import CulturalGroupManager from '@/components/admin/cultural-groups/cultural-group-manager'
import { requireAdminPermission } from '@/lib/auth/authorization'

export const metadata: Metadata = {
  title: 'Grupos culturais | Painel administrativo',
  description:
    'Gerenciamento dos grupos e manifestações culturais de São Francisco do Conde.'
}

export default async function CulturalGroupsAdminPage() {
  await requireAdminPermission('site.culturalGroups.view')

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
              <span className='font-medium'>Grupos culturais</span>
            </li>
          </ul>
        </div>

        <div className='mt-3'>
          <h1 className='text-2xl font-bold tracking-tight'>
            Grupos culturais
          </h1>
          <p className='mt-1 text-sm text-base-content/60'>
            Cadastre e gerencie grupos, manifestações e tradições culturais.
          </p>
        </div>
      </div>

      <CulturalGroupManager />
    </div>
  )
}
