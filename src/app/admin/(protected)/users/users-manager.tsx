'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent
} from 'react'

import {
  PERMISSION_GROUPS,
  PERMISSIONS,
  PROFILE_TEMPLATES,
  type AdminUser,
  type Permission,
  type ProfileType,
  type UserStatus
} from '@/lib/auth/permissions'

interface CurrentUser {
  uid: string
  isOwner: boolean
  permissions: Permission[]
}

interface UsersManagerProps {
  currentUser: CurrentUser
}

interface UserForm {
  name: string
  email: string
  profileType: ProfileType
  permissions: Permission[]
}

const PROFILE_LABELS: Record<ProfileType, string> = {
  owner: 'Proprietário',
  administrator: 'Administrador',
  editor: 'Editor',
  author: 'Autor',
  reviewer: 'Avaliador',
  custom: 'Personalizado'
}

const STATUS_LABELS: Record<UserStatus, string> = {
  active: 'Ativo',
  pending: 'Pendente',
  suspended: 'Suspenso'
}

function hasAccess(currentUser: CurrentUser, permission: Permission) {
  return currentUser.isOwner || currentUser.permissions.includes(permission)
}

function getErrorMessage(data: unknown, fallback: string): string {
  if (data && typeof data === 'object') {
    if ('message' in data && typeof data.message === 'string') {
      return data.message
    }

    if ('error' in data && typeof data.error === 'string') {
      return data.error
    }
  }

  return fallback
}

function getStatusClass(status: UserStatus) {
  switch (status) {
    case 'active':
      return 'badge-success'
    case 'pending':
      return 'badge-warning'
    case 'suspended':
      return 'badge-error'
  }
}

export function UsersManager({ currentUser }: UsersManagerProps) {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [invitationLink, setInvitationLink] = useState('')

  const [form, setForm] = useState<UserForm>({
    name: '',
    email: '',
    profileType: 'author',
    permissions: []
  })

  const canView = hasAccess(currentUser, 'users.view')
  const canInvite = hasAccess(currentUser, 'users.invite')
  const canEdit = hasAccess(currentUser, 'users.edit')
  const canManagePermissions = hasAccess(currentUser, 'users.managePermissions')
  const canSuspend = hasAccess(currentUser, 'users.suspend')
  const canRemove = hasAccess(currentUser, 'users.remove')

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/admin/users', {
        method: 'GET',
        cache: 'no-store'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Não foi possível carregar os usuários.')
        )
      }

      setUsers(Array.isArray(data.users) ? data.users : [])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao carregar usuários.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadUsers()
  }, [loadUsers])

  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    if (!normalizedSearch) return users

    return users.filter(user => {
      return (
        user.name.toLowerCase().includes(normalizedSearch) ||
        user.email.toLowerCase().includes(normalizedSearch)
      )
    })
  }, [users, search])

  const counters = useMemo(
    () => ({
      total: users.length,
      active: users.filter(user => user.status === 'active').length,
      pending: users.filter(user => user.status === 'pending').length,
      suspended: users.filter(user => user.status === 'suspended').length
    }),
    [users]
  )

  function getAllowedTemplate(profileType: ProfileType): Permission[] {
    if (profileType === 'owner' || profileType === 'custom') {
      return []
    }

    const template: Permission[] = PROFILE_TEMPLATES[profileType]

    if (currentUser.isOwner) {
      return [...template]
    }

    return template.filter((permission: Permission) =>
      currentUser.permissions.includes(permission)
    )
  }

  function openCreateModal() {
    setEditingUser(null)
    setForm({
      name: '',
      email: '',
      profileType: 'author',
      permissions: getAllowedTemplate('author')
    })
    setInvitationLink('')
    setError('')
    setSuccess('')
    setModalOpen(true)
  }

  function openEditModal(user: AdminUser) {
    setEditingUser(user)
    setForm({
      name: user.name,
      email: user.email,
      profileType: user.profileType,
      permissions: [...user.permissions]
    })
    setInvitationLink('')
    setError('')
    setSuccess('')
    setModalOpen(true)
  }

  function closeModal() {
    if (saving) return

    setModalOpen(false)
    setEditingUser(null)
    setInvitationLink('')
  }

  function changeProfile(profileType: ProfileType) {
    if (!currentUser.isOwner && !canManagePermissions) return

    setForm(previous => ({
      ...previous,
      profileType,
      permissions:
        profileType === 'custom'
          ? previous.permissions
          : getAllowedTemplate(profileType)
    }))
  }

  function togglePermission(permission: Permission) {
    if (!currentUser.isOwner && !canManagePermissions) return

    setForm(previous => {
      const exists = previous.permissions.includes(permission)

      return {
        ...previous,
        profileType: 'custom',
        permissions: exists
          ? previous.permissions.filter(item => item !== permission)
          : [...previous.permissions, permission]
      }
    })
  }

  function toggleGroup(permissions: readonly Permission[]) {
    if (!currentUser.isOwner && !canManagePermissions) return

    setForm(previous => {
      const allSelected = permissions.every(permission =>
        previous.permissions.includes(permission)
      )

      const nextPermissions = allSelected
        ? previous.permissions.filter(
            permission => !permissions.includes(permission)
          )
        : [...new Set([...previous.permissions, ...permissions])]

      return {
        ...previous,
        profileType: 'custom',
        permissions: nextPermissions
      }
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')
    setInvitationLink('')

    try {
      const isEditing = Boolean(editingUser)

      const endpoint = isEditing
        ? `/api/admin/users/${editingUser?.uid}`
        : '/api/admin/users'

      let payload: Record<string, unknown>

      if (isEditing) {
        payload = {}

        if (canEdit) {
          payload.name = form.name.trim()
        }

        if (canManagePermissions) {
          payload.profileType = form.profileType
          payload.permissions = form.permissions
        }
      } else {
        payload = {
          name: form.name.trim(),
          email: form.email.trim(),
          profileType: form.profileType,
          permissions: form.permissions
        }
      }

      if (Object.keys(payload).length === 0) {
        throw new Error('Você não possui permissão para alterar esses dados.')
      }

      const response = await fetch(endpoint, {
        method: isEditing ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Não foi possível salvar o usuário.')
        )
      }

      if (!isEditing && typeof data.invitationLink === 'string') {
        setInvitationLink(data.invitationLink)
        setSuccess('Convite criado. Copie o link e envie à pessoa.')
      } else {
        setSuccess('Usuário atualizado com sucesso.')
        setModalOpen(false)
      }

      await loadUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar usuário.')
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(user: AdminUser, status: 'active' | 'suspended') {
    const action = status === 'active' ? 'ativar' : 'suspender'

    if (!window.confirm(`Deseja ${action} ${user.name}?`)) return

    setError('')
    setSuccess('')

    try {
      const response = await fetch(`/api/admin/users/${user.uid}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Não foi possível atualizar o usuário.')
        )
      }

      setSuccess(
        status === 'active'
          ? 'Usuário ativado. O acesso administrativo está liberado.'
          : 'Usuário suspenso. O acesso administrativo foi bloqueado.'
      )

      await loadUsers()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao atualizar usuário.'
      )
    }
  }

  async function removeUser(user: AdminUser) {
    if (user.isOwner) return

    const confirmed = window.confirm(
      `Tem certeza que deseja remover ${user.name}?\n\nEssa ação exclui a conta de autenticação e o cadastro administrativo.`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      const response = await fetch(`/api/admin/users/${user.uid}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Não foi possível remover o usuário.')
        )
      }

      setSuccess('Usuário removido com sucesso.')
      await loadUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover usuário.')
    }
  }

  async function copyInvitationLink() {
    if (!invitationLink) return

    try {
      await navigator.clipboard.writeText(invitationLink)
      setSuccess('Link copiado. Agora você pode enviá-lo ao convidado.')
    } catch {
      setError(
        'Não foi possível copiar automaticamente. Selecione e copie o link.'
      )
    }
  }

  if (!canView) {
    return (
      <div className='alert alert-warning'>
        <span>
          Você não tem permissão para visualizar o gerenciamento de usuários.
        </span>
      </div>
    )
  }

  return (
    <div className='min-w-0 space-y-6'>
      <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
        <div className='stat min-w-0 rounded-box border border-base-300 bg-base-100'>
          <div className='stat-title'>Total</div>
          <div className='stat-value text-2xl'>{counters.total}</div>
          <div className='stat-desc'>Usuários cadastrados</div>
        </div>

        <div className='stat min-w-0 rounded-box border border-base-300 bg-base-100'>
          <div className='stat-title'>Ativos</div>
          <div className='stat-value text-2xl text-success'>
            {counters.active}
          </div>
          <div className='stat-desc'>Com acesso liberado</div>
        </div>

        <div className='stat min-w-0 rounded-box border border-base-300 bg-base-100'>
          <div className='stat-title'>Pendentes</div>
          <div className='stat-value text-2xl text-warning'>
            {counters.pending}
          </div>
          <div className='stat-desc'>Aguardando ativação</div>
        </div>

        <div className='stat min-w-0 rounded-box border border-base-300 bg-base-100'>
          <div className='stat-title'>Suspensos</div>
          <div className='stat-value text-2xl text-error'>
            {counters.suspended}
          </div>
          <div className='stat-desc'>Acesso bloqueado</div>
        </div>
      </div>

      {error && (
        <div className='alert alert-error'>
          <span>{error}</span>
          <button
            type='button'
            className='btn btn-ghost btn-sm'
            onClick={() => setError('')}>
            Fechar
          </button>
        </div>
      )}

      {success && !modalOpen && (
        <div className='alert alert-success'>
          <span>{success}</span>
          <button
            type='button'
            className='btn btn-ghost btn-sm'
            onClick={() => setSuccess('')}>
            Fechar
          </button>
        </div>
      )}

      <div className='flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <label className='input input-bordered flex w-full items-center gap-2 sm:max-w-md'>
          <svg
            xmlns='http://www.w3.org/2000/svg'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            className='h-4 w-4 shrink-0 opacity-60'>
            <circle cx='11' cy='11' r='8' />
            <path d='m21 21-4.35-4.35' />
          </svg>

          <input
            type='search'
            className='min-w-0 grow'
            placeholder='Buscar por nome ou e-mail...'
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </label>

        {canInvite && (
          <button
            type='button'
            className='btn btn-primary shrink-0'
            onClick={openCreateModal}>
            <span className='text-lg'>+</span>
            Convidar usuário
          </button>
        )}
      </div>

      <div className='overflow-hidden rounded-box border border-base-300 bg-base-100'>
        {loading ? (
          <div className='flex justify-center p-12'>
            <span className='loading loading-spinner loading-lg' />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className='p-10 text-center'>
            <h3 className='font-semibold'>Nenhum usuário encontrado</h3>
            <p className='mt-1 text-sm text-base-content/60'>
              Tente outro termo de busca ou convide um colaborador.
            </p>
          </div>
        ) : (
          <>
            {/* Tabela para telas médias e grandes */}
            <div className='hidden overflow-x-auto md:block'>
              <table className='table table-fixed w-full'>
                <colgroup>
                  <col className='w-[30%]' />
                  <col className='w-[17%]' />
                  <col className='w-[13%]' />
                  <col className='w-[13%]' />
                  <col className='w-[27%]' />
                </colgroup>

                <thead>
                  <tr>
                    <th>Usuário</th>
                    <th>Perfil</th>
                    <th>Situação</th>
                    <th>Permissões</th>
                    <th className='text-right'>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.uid} className='align-middle'>
                      <td className='min-w-0'>
                        <div
                          className='truncate font-semibold'
                          title={user.name}>
                          {user.name}
                        </div>
                        <div
                          className='break-all text-xs text-base-content/60'
                          title={user.email}>
                          {user.email}
                        </div>
                      </td>

                      <td>
                        <span className='text-sm'>
                          {PROFILE_LABELS[user.profileType]}
                        </span>
                        {user.isOwner && (
                          <div className='mt-1'>
                            <span className='badge badge-primary badge-sm'>
                              Acesso total
                            </span>
                          </div>
                        )}
                      </td>

                      <td>
                        <span
                          className={`badge badge-outline whitespace-nowrap ${getStatusClass(user.status)}`}>
                          {STATUS_LABELS[user.status]}
                        </span>
                      </td>

                      <td>
                        <span className='text-sm'>
                          {user.isOwner
                            ? 'Todas'
                            : `${user.permissions.length} permissões`}
                        </span>
                      </td>

                      <td>
                        <div className='flex flex-wrap justify-end gap-1'>
                          {(canEdit || canManagePermissions) &&
                            !user.isOwner && (
                              <button
                                type='button'
                                className='btn btn-ghost btn-xs'
                                onClick={() => openEditModal(user)}>
                                Editar
                              </button>
                            )}

                          {canSuspend && !user.isOwner && (
                            <button
                              type='button'
                              className={`btn btn-xs ${
                                user.status === 'active'
                                  ? 'btn-ghost'
                                  : 'btn-outline btn-success'
                              }`}
                              onClick={() =>
                                updateStatus(
                                  user,
                                  user.status === 'active'
                                    ? 'suspended'
                                    : 'active'
                                )
                              }>
                              {user.status === 'active'
                                ? 'Suspender'
                                : 'Ativar'}
                            </button>
                          )}

                          {canRemove && !user.isOwner && (
                            <button
                              type='button'
                              className='btn btn-ghost btn-xs text-error'
                              onClick={() => removeUser(user)}>
                              Remover
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cartões para telas pequenas */}
            <div className='divide-y divide-base-300 md:hidden'>
              {filteredUsers.map(user => (
                <article key={user.uid} className='space-y-3 p-4'>
                  <div className='flex min-w-0 items-start justify-between gap-3'>
                    <div className='min-w-0'>
                      <h3 className='break-words font-semibold'>{user.name}</h3>
                      <p className='break-all text-xs text-base-content/60'>
                        {user.email}
                      </p>
                    </div>

                    <span
                      className={`badge badge-outline shrink-0 ${getStatusClass(user.status)}`}>
                      {STATUS_LABELS[user.status]}
                    </span>
                  </div>

                  <div className='flex flex-wrap items-center gap-2 text-sm'>
                    <span className='rounded-lg bg-base-200 px-2 py-1'>
                      {PROFILE_LABELS[user.profileType]}
                    </span>

                    {user.isOwner ? (
                      <span className='badge badge-primary badge-sm'>
                        Acesso total
                      </span>
                    ) : (
                      <span className='text-xs text-base-content/60'>
                        {user.permissions.length} permissões
                      </span>
                    )}
                  </div>

                  <div className='flex flex-wrap gap-2 border-t border-base-200 pt-3'>
                    {(canEdit || canManagePermissions) && !user.isOwner && (
                      <button
                        type='button'
                        className='btn btn-sm btn-outline'
                        onClick={() => openEditModal(user)}>
                        Editar
                      </button>
                    )}

                    {canSuspend && !user.isOwner && (
                      <button
                        type='button'
                        className={`btn btn-sm ${
                          user.status === 'active'
                            ? 'btn-ghost'
                            : 'btn-outline btn-success'
                        }`}
                        onClick={() =>
                          updateStatus(
                            user,
                            user.status === 'active' ? 'suspended' : 'active'
                          )
                        }>
                        {user.status === 'active' ? 'Suspender' : 'Ativar'}
                      </button>
                    )}

                    {canRemove && !user.isOwner && (
                      <button
                        type='button'
                        className='btn btn-sm btn-ghost text-error'
                        onClick={() => removeUser(user)}>
                        Remover
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      {modalOpen && (
        <div className='fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-6'>
          <div className='my-auto w-full max-w-4xl overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-2xl'>
            <div className='flex items-start justify-between gap-4 border-b border-base-300 p-5'>
              <div className='min-w-0'>
                <h2 className='text-xl font-bold'>
                  {editingUser ? 'Editar usuário' : 'Convidar usuário'}
                </h2>
                <p className='mt-1 text-sm text-base-content/60'>
                  Defina os dados e os acessos que essa pessoa terá no painel.
                </p>
              </div>

              <button
                type='button'
                className='btn btn-circle btn-ghost btn-sm shrink-0'
                onClick={closeModal}
                disabled={saving}
                aria-label='Fechar'>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className='max-h-[70vh] space-y-6 overflow-y-auto p-5'>
                {error && (
                  <div className='alert alert-error'>
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div className='alert alert-success'>
                    <span>{success}</span>
                  </div>
                )}

                {invitationLink && (
                  <div className='rounded-box border border-success/30 bg-success/5 p-4'>
                    <h3 className='font-semibold'>Link de convite gerado</h3>

                    <p className='mt-1 text-sm text-base-content/70'>
                      Envie este link à pessoa para que ela defina a senha da
                      conta.
                    </p>

                    <input
                      className='input input-bordered mt-3 w-full'
                      readOnly
                      value={invitationLink}
                      onFocus={event => event.currentTarget.select()}
                    />

                    <button
                      type='button'
                      className='btn btn-success btn-sm mt-3'
                      onClick={copyInvitationLink}>
                      Copiar link
                    </button>

                    <p className='mt-3 text-xs text-base-content/60'>
                      Depois que a pessoa definir a senha, você poderá ativar o
                      acesso administrativo diretamente nesta listagem.
                    </p>
                  </div>
                )}

                <div className='grid gap-4 sm:grid-cols-2'>
                  <label className='form-control min-w-0'>
                    <span className='label-text mb-2 font-medium'>
                      Nome completo
                    </span>
                    <input
                      className='input input-bordered w-full'
                      value={form.name}
                      onChange={event =>
                        setForm(previous => ({
                          ...previous,
                          name: event.target.value
                        }))
                      }
                      required
                      minLength={2}
                      disabled={saving || (Boolean(editingUser) && !canEdit)}
                      placeholder='Nome do colaborador'
                    />
                  </label>

                  <label className='form-control min-w-0'>
                    <span className='label-text mb-2 font-medium'>E-mail</span>
                    <input
                      type='email'
                      className='input input-bordered w-full'
                      value={form.email}
                      onChange={event =>
                        setForm(previous => ({
                          ...previous,
                          email: event.target.value
                        }))
                      }
                      required
                      disabled={saving || Boolean(editingUser)}
                      placeholder='email@exemplo.com'
                    />
                  </label>
                </div>

                <div className='divider'>Perfil inicial</div>

                <label className='form-control max-w-md'>
                  <span className='label-text mb-2 font-medium'>
                    Modelo de permissões
                  </span>

                  <select
                    className='select select-bordered w-full'
                    value={form.profileType}
                    onChange={event =>
                      changeProfile(event.target.value as ProfileType)
                    }
                    disabled={
                      saving || (!currentUser.isOwner && !canManagePermissions)
                    }>
                    <option value='author'>Autor</option>
                    <option value='reviewer'>Avaliador</option>
                    <option value='editor'>Editor</option>
                    {currentUser.isOwner && (
                      <option value='administrator'>Administrador</option>
                    )}
                    <option value='custom'>Personalizado</option>
                  </select>

                  <span className='label-text-alt mt-2 text-base-content/60'>
                    O perfil aplica um conjunto inicial. Você pode ajustar cada
                    permissão individualmente.
                  </span>
                </label>

                <div className='divider'>Permissões individuais</div>

                <div className='space-y-4'>
                  {PERMISSION_GROUPS.map(group => {
                    const selectedCount = group.permissions.filter(permission =>
                      form.permissions.includes(permission)
                    ).length

                    const allSelected =
                      selectedCount === group.permissions.length

                    const canChangeGroup =
                      currentUser.isOwner || canManagePermissions

                    return (
                      <section
                        key={group.id}
                        className='overflow-hidden rounded-box border border-base-300'>
                        <div className='flex flex-wrap items-center justify-between gap-3 border-b border-base-300 bg-base-200/40 px-4 py-3'>
                          <div>
                            <h3 className='font-semibold'>{group.label}</h3>
                            <p className='text-xs text-base-content/60'>
                              {selectedCount} de {group.permissions.length}{' '}
                              permissões selecionadas
                            </p>
                          </div>

                          <button
                            type='button'
                            className='btn btn-ghost btn-xs'
                            disabled={saving || !canChangeGroup}
                            onClick={() => toggleGroup(group.permissions)}>
                            {allSelected
                              ? 'Desmarcar todas'
                              : 'Selecionar todas'}
                          </button>
                        </div>

                        <div className='grid gap-3 p-4 sm:grid-cols-2'>
                          {group.permissions.map(permission => (
                            <label
                              key={permission}
                              className='flex min-w-0 cursor-pointer items-start gap-3'>
                              <input
                                type='checkbox'
                                className='checkbox checkbox-primary checkbox-sm mt-0.5 shrink-0'
                                checked={form.permissions.includes(permission)}
                                disabled={saving || !canChangeGroup}
                                onChange={() => togglePermission(permission)}
                              />

                              <span className='min-w-0'>
                                <span className='block text-sm font-medium'>
                                  {PERMISSIONS[permission]}
                                </span>
                                <span className='block break-all text-xs text-base-content/50'>
                                  {permission}
                                </span>
                              </span>
                            </label>
                          ))}
                        </div>
                      </section>
                    )
                  })}
                </div>

                <div className='rounded-box bg-base-200/50 p-4'>
                  <div className='font-semibold'>
                    {form.permissions.length} permissões selecionadas
                  </div>
                  <p className='mt-1 text-xs text-base-content/60'>
                    Essas permissões serão verificadas no servidor nas operações
                    administrativas.
                  </p>
                </div>
              </div>

              <div className='flex flex-col-reverse justify-end gap-2 border-t border-base-300 p-5 sm:flex-row'>
                <button
                  type='button'
                  className='btn btn-ghost'
                  onClick={closeModal}
                  disabled={saving}>
                  Fechar
                </button>

                {!invitationLink && (
                  <button
                    type='submit'
                    className='btn btn-primary'
                    disabled={
                      saving ||
                      (Boolean(editingUser) &&
                        !canEdit &&
                        !canManagePermissions)
                    }>
                    {saving && (
                      <span className='loading loading-spinner loading-sm' />
                    )}
                    {editingUser ? 'Salvar alterações' : 'Criar convite'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
