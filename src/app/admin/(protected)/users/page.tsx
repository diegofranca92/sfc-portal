import { requireAdminSession } from '@/lib/auth/session'
import { UsersManager } from './users-manager'

export default async function AdminUsersPage() {
  const session = await requireAdminSession()

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-base-content'>
          Usuários e permissões
        </h1>

        <p className='mt-1 text-sm text-base-content/60'>
          Gerencie os acessos ao painel administrativo e as permissões de cada
          colaborador.
        </p>
      </div>

      <UsersManager
        currentUser={{
          uid: session.uid,
          isOwner: session.isOwner,
          permissions: session.permissions
        }}
      />
    </div>
  )
}
