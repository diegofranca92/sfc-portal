import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ContentDetail } from '@/components/public/content'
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
      title: 'Conteúdo cultural não encontrado'
    }
  }

  return {
    title: item.title,
    description: item.excerpt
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
    <ContentDetail
      item={item}
      relatedItems={[]}
      basePath='/cultura'
      sectionLabel='Cultura'
    />
  )
}
