import { hasPermission } from '@/lib/auth/permissions'
import { requireAdminSession } from '@/lib/auth/session'

import { AdminDashboardClient } from './dashboard-client'

export default async function AdminDashboardPage() {
  const admin = await requireAdminSession()

  const permissions = {
    banners:
      hasPermission(admin, 'site.banners.view') ||
      hasPermission(admin, 'site.banners.create'),

    attractions:
      hasPermission(admin, 'site.attractions.view') ||
      hasPermission(admin, 'site.attractions.create'),

    groups:
      hasPermission(admin, 'site.culturalGroups.view') ||
      hasPermission(admin, 'site.culturalGroups.create'),

    events:
      hasPermission(admin, 'site.events.view') ||
      hasPermission(admin, 'site.events.create'),

    articles:
      hasPermission(admin, 'blog.articles.view') ||
      hasPermission(admin, 'blog.articles.create'),

    users: hasPermission(admin, 'users.view'),

    canViewAttractions: hasPermission(admin, 'site.attractions.view'),
    canViewGroups: hasPermission(admin, 'site.culturalGroups.view'),
    canViewEvents: hasPermission(admin, 'site.events.view'),

    historicalReviews:
      hasPermission(admin, 'reviews.historical.view') ||
      hasPermission(admin, 'reviews.historical.evaluate') ||
      hasPermission(admin, 'reviews.historical.requestChanges') ||
      hasPermission(admin, 'reviews.historical.approve'),

    generalReviews:
      hasPermission(admin, 'reviews.general.view') ||
      hasPermission(admin, 'reviews.general.evaluate') ||
      hasPermission(admin, 'reviews.general.requestChanges') ||
      hasPermission(admin, 'reviews.general.approve')
  }

  return (
    <AdminDashboardClient
      profileType={admin.profileType}
      isOwner={admin.isOwner}
      adminName={admin.name}
      permissions={permissions}
    />
  )
}
