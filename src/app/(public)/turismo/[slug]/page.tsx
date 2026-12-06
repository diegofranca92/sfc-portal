
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContentDetail } from "@/components/public/content";
import {
  TOURISM_CONTENT,
  getTourismContent,
} from "@/lib/data/portal-content";

interface TourismDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return TOURISM_CONTENT
    .filter((item) => item.published)
    .map((item) => ({
      slug: item.slug,
    }));
}

export async function generateMetadata({
  params,
}: TourismDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getTourismContent(slug);

  if (!item) {
    return {
      title: "Atrativo não encontrado",
    };
  }

  return {
    title: item.title,
    description: item.excerpt,
  };
}

export default async function TourismDetailPage({
  params,
}: TourismDetailPageProps) {
  const { slug } = await params;
  const item = getTourismContent(slug);

  if (!item) {
    notFound();
  }

  const relatedItems = (item.relatedSlugs ?? [])
    .map((relatedSlug) => getTourismContent(relatedSlug))
    .filter(
      (related): related is NonNullable<typeof related> => !!related
    );

  return (
    <ContentDetail
      item={item}
      relatedItems={relatedItems}
      basePath="/turismo"
      sectionLabel="Turismo"
    />
  );
}
