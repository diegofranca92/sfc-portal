import type { Permission } from '@/lib/auth/permissions'
import type { GuideResource } from '@/types/resident-guide'

export const GUIDE_RESOURCES: Record<
  GuideResource,
  {
    collection: string
    label: string
    permission: {
      view: Permission
      create: Permission
      edit: Permission
      delete: Permission
    }
  }
> = {
  categories: {
    collection: 'residentGuideCategories',
    label: 'Categoria',
    permission: {
      view: 'guide.categories.view',
      create: 'guide.categories.create',
      edit: 'guide.categories.edit',
      delete: 'guide.categories.delete'
    }
  },
  services: {
    collection: 'residentGuideServices',
    label: 'Serviço',
    permission: {
      view: 'guide.services.view',
      create: 'guide.services.create',
      edit: 'guide.services.edit',
      delete: 'guide.services.delete'
    }
  },
  transport: {
    collection: 'residentGuideTransport',
    label: 'Transporte',
    permission: {
      view: 'guide.transport.view',
      create: 'guide.transport.create',
      edit: 'guide.transport.edit',
      delete: 'guide.transport.delete'
    }
  },
  sources: {
    collection: 'residentGuideSources',
    label: 'Fonte',
    permission: {
      view: 'guide.sources.view',
      create: 'guide.sources.create',
      edit: 'guide.sources.edit',
      delete: 'guide.sources.delete'
    }
  },
  alerts: {
    collection: 'residentGuideAlerts',
    label: 'Aviso',
    permission: {
      view: 'guide.alerts.view',
      create: 'guide.alerts.create',
      edit: 'guide.alerts.edit',
      delete: 'guide.alerts.delete'
    }
  }
}

export function isGuideResource(
  value: string
): value is GuideResource {
  return Object.prototype.hasOwnProperty.call(
    GUIDE_RESOURCES,
    value
  )
}

export function slugifyGuide(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function normalizeGuideStatus(
  value: unknown
): 'draft' | 'published' | 'archived' {
  if (
    value === 'published' ||
    value === 'archived'
  ) {
    return value
  }

  return 'draft'
}