import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CulturalGroupDetail } from '@/components/public/content/cultural-group-detail'
import { getCultureContent } from '@/lib/data/portal-content'

export const instant = false

interface CultureDetailPageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({
  params
}: CultureDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const item = await getCultureContent(slug)

  if (!item) {
    return {
      title: 'Grupo cultural não encontrado'
    }
  }

  return {
    title: item.title,
    description: item.excerpt,
    openGraph: {
      title: item.title,
      description: item.excerpt,
      images: item.coverImage ? [item.coverImage] : []
    }
  }
}

export default async function CultureDetailPage({
  params
}: CultureDetailPageProps) {
  const { slug } = await params
  const item = await getCultureContent(slug)

  if (!item) {
    notFound()
  }

  return (
    <CulturalGroupDetail
      item={item}
      basePath='/cultura'
      sectionLabel='Cultura'
    />
  )
}
