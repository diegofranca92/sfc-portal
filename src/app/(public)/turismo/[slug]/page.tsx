import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ContentDetail } from '@/components/public/content'
import {
  getTourismContent,
  getTourismContents
} from '@/lib/data/portal-content'

export const instant = false

interface TourismDetailPageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({
  params
}: TourismDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const item = await getTourismContent(slug)

  if (!item) {
    return {
      title: 'Atrativo não encontrado',
      description: 'O atrativo solicitado não foi encontrado.'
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

export default async function TourismDetailPage({
  params
}: TourismDetailPageProps) {
  const { slug } = await params

  const [item, items] = await Promise.all([
    getTourismContent(slug),
    getTourismContents()
  ])

  if (!item) {
    notFound()
  }

  const relatedItems = (item.relatedSlugs ?? [])
    .map(relatedSlug =>
      items.find(
        attraction => attraction.slug === relatedSlug && attraction.published
      )
    )
    .filter((related): related is NonNullable<typeof related> =>
      Boolean(related)
    )

  return (
    <ContentDetail
      item={item}
      relatedItems={relatedItems}
      basePath='/turismo'
      sectionLabel='Turismo'
    />
  )
}
