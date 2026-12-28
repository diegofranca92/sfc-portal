export const PERMISSIONS = {
  'dashboard.view': 'Visualizar painel',

  'site.banners.view': 'Visualizar banners',
  'site.banners.create': 'Criar banners',
  'site.banners.edit': 'Editar banners',
  'site.banners.delete': 'Excluir banners',
  'site.banners.toggle': 'Ativar e desativar banners',

  'site.attractions.view': 'Visualizar atrativos',
  'site.attractions.create': 'Criar atrativos',
  'site.attractions.edit': 'Editar atrativos',
  'site.attractions.delete': 'Excluir atrativos',
  'site.attractions.submit': 'Enviar atrativos para revisão',
  'site.attractions.approve': 'Aprovar atrativos',
  'site.attractions.publish': 'Publicar atrativos',
  'site.attractions.unpublish': 'Retirar atrativos do ar',

  'site.culturalGroups.view': 'Visualizar grupos culturais',
  'site.culturalGroups.create': 'Criar grupos culturais',
  'site.culturalGroups.edit': 'Editar grupos culturais',
  'site.culturalGroups.delete': 'Excluir grupos culturais',
  'site.culturalGroups.submit': 'Enviar grupos para revisão',
  'site.culturalGroups.approve': 'Aprovar grupos culturais',
  'site.culturalGroups.publish': 'Publicar grupos culturais',
  'site.culturalGroups.unpublish': 'Retirar grupos culturais do ar',

  'site.events.view': 'Visualizar eventos',
  'site.events.create': 'Criar eventos',
  'site.events.edit': 'Editar eventos',
  'site.events.delete': 'Excluir eventos',
  'site.events.submit': 'Enviar eventos para revisão',
  'site.events.approve': 'Aprovar eventos',
  'site.events.publish': 'Publicar eventos',
  'site.events.unpublish': 'Retirar eventos do ar',

  'blog.articles.view': 'Visualizar artigos',
  'blog.articles.create': 'Criar artigos',
  'blog.articles.edit': 'Editar artigos',
  'blog.articles.delete': 'Excluir artigos',
  'blog.articles.submit': 'Enviar artigos para avaliação',
  'blog.articles.approve': 'Aprovar artigos',
  'blog.articles.publish': 'Publicar artigos',
  'blog.articles.unpublish': 'Retirar artigos do ar',

  'reviews.historical.view': 'Visualizar avaliações históricas',
  'reviews.historical.evaluate': 'Avaliar conteúdo histórico',
  'reviews.historical.requestChanges': 'Solicitar correções históricas',
  'reviews.historical.approve': 'Aprovar conteúdo histórico',

  'reviews.general.view': 'Visualizar avaliações gerais',
  'reviews.general.evaluate': 'Avaliar conteúdo geral',
  'reviews.general.requestChanges': 'Solicitar correções gerais',
  'reviews.general.approve': 'Aprovar conteúdo geral',

  'users.view': 'Visualizar usuários',
  'users.invite': 'Convidar usuários',
  'users.edit': 'Editar usuários',
  'users.managePermissions': 'Gerenciar permissões',
  'users.suspend': 'Suspender usuários',
  'users.remove': 'Remover usuários'
} as const

export type Permission = keyof typeof PERMISSIONS

export type ProfileType =
  | 'owner'
  | 'administrator'
  | 'editor'
  | 'author'
  | 'reviewer'
  | 'custom'

export type UserStatus = 'active' | 'pending' | 'suspended'

export interface AdminUser {
  uid: string
  name: string
  email: string
  profileType: ProfileType
  status: UserStatus
  permissions: Permission[]
  isOwner: boolean
  createdAt?: string | null
  updatedAt?: string | null
}

export interface AdminSession extends AdminUser {}

export const PERMISSION_GROUPS = [
  {
    id: 'dashboard',
    label: 'Painel',
    permissions: ['dashboard.view']
  },
  {
    id: 'site.banners',
    label: 'Banners',
    permissions: [
      'site.banners.view',
      'site.banners.create',
      'site.banners.edit',
      'site.banners.delete',
      'site.banners.toggle'
    ]
  },
  {
    id: 'site.attractions',
    label: 'Atrativos turísticos',
    permissions: [
      'site.attractions.view',
      'site.attractions.create',
      'site.attractions.edit',
      'site.attractions.delete',
      'site.attractions.submit',
      'site.attractions.approve',
      'site.attractions.publish',
      'site.attractions.unpublish'
    ]
  },
  {
    id: 'site.culturalGroups',
    label: 'Grupos culturais',
    permissions: [
      'site.culturalGroups.view',
      'site.culturalGroups.create',
      'site.culturalGroups.edit',
      'site.culturalGroups.delete',
      'site.culturalGroups.submit',
      'site.culturalGroups.approve',
      'site.culturalGroups.publish',
      'site.culturalGroups.unpublish'
    ]
  },
  {
    id: 'site.events',
    label: 'Eventos',
    permissions: [
      'site.events.view',
      'site.events.create',
      'site.events.edit',
      'site.events.delete',
      'site.events.submit',
      'site.events.approve',
      'site.events.publish',
      'site.events.unpublish'
    ]
  },
  {
    id: 'blog.articles',
    label: 'Blog e artigos',
    permissions: [
      'blog.articles.view',
      'blog.articles.create',
      'blog.articles.edit',
      'blog.articles.delete',
      'blog.articles.submit',
      'blog.articles.approve',
      'blog.articles.publish',
      'blog.articles.unpublish'
    ]
  },
  {
    id: 'reviews.historical',
    label: 'Avaliação histórica',
    permissions: [
      'reviews.historical.view',
      'reviews.historical.evaluate',
      'reviews.historical.requestChanges',
      'reviews.historical.approve'
    ]
  },
  {
    id: 'reviews.general',
    label: 'Avaliação geral',
    permissions: [
      'reviews.general.view',
      'reviews.general.evaluate',
      'reviews.general.requestChanges',
      'reviews.general.approve'
    ]
  },
  {
    id: 'users',
    label: 'Gerenciamento de usuários',
    permissions: [
      'users.view',
      'users.invite',
      'users.edit',
      'users.managePermissions',
      'users.suspend',
      'users.remove'
    ]
  }
] as const satisfies ReadonlyArray<{
  id: string
  label: string
  permissions: readonly Permission[]
}>

export const PROFILE_TEMPLATES: Record<
  Exclude<ProfileType, 'owner' | 'custom'>,
  Permission[]
> = {
  administrator: Object.keys(PERMISSIONS) as Permission[],

  editor: [
    'dashboard.view',
    'site.banners.view',
    'site.banners.create',
    'site.banners.edit',
    'site.attractions.view',
    'site.attractions.create',
    'site.attractions.edit',
    'site.attractions.submit',
    'site.culturalGroups.view',
    'site.culturalGroups.create',
    'site.culturalGroups.edit',
    'site.culturalGroups.submit',
    'site.events.view',
    'site.events.create',
    'site.events.edit',
    'site.events.submit',
    'blog.articles.view',
    'blog.articles.create',
    'blog.articles.edit',
    'blog.articles.submit'
  ],

  author: [
    'dashboard.view',
    'blog.articles.view',
    'blog.articles.create',
    'blog.articles.edit',
    'blog.articles.submit'
  ],

  reviewer: [
    'dashboard.view',
    'blog.articles.view',
    'reviews.historical.view',
    'reviews.historical.evaluate',
    'reviews.historical.requestChanges',
    'reviews.general.view',
    'reviews.general.evaluate',
    'reviews.general.requestChanges'
  ]
}

export function isOwnerUser(
  user: Pick<AdminUser, 'isOwner' | 'profileType'>
): boolean {
  return user.isOwner === true || user.profileType === 'owner'
}

export function hasPermission(
  user: Pick<AdminUser, 'isOwner' | 'profileType' | 'permissions'>,
  permission: Permission
): boolean {
  return isOwnerUser(user) || user.permissions.includes(permission)
}

export function getAllPermissions(): Permission[] {
  return Object.keys(PERMISSIONS) as Permission[]
}

export function isValidPermission(value: unknown): value is Permission {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(PERMISSIONS, value)
  )
}

export function normalizePermissions(value: unknown): Permission[] {
  if (!Array.isArray(value)) return []

  return [...new Set(value.filter(isValidPermission))]
}

export function isProfileType(value: unknown): value is ProfileType {
  return (
    value === 'owner' ||
    value === 'administrator' ||
    value === 'editor' ||
    value === 'author' ||
    value === 'reviewer' ||
    value === 'custom'
  )
}

export function isUserStatus(value: unknown): value is UserStatus {
  return (
    value === 'active' ||
    value === 'pending' ||
    value === 'suspended'
  )
}