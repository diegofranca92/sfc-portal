import { BannerManager } from '@/components/admin/banners/banner-manager'
import { requireAdminPermission } from '@/lib/auth/authorization'

export default async function AdminBannersPage() {
  await requireAdminPermission('site.banners.view')

  return <BannerManager />
}
