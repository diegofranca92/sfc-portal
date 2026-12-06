
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  HOME_ATTRACTIONS,
  type Attraction,
} from "@/lib/data/home";

import { getHomepageData } from "@/lib/data/queries";
import { SectionHeading } from "@/components/public/sections";
import { AttractionCard } from "./attraction-card";

export function AttractionsSection() {
  const { tourism } = getHomepageData();

  const featuredAttractions: Attraction[] =
    tourism.length > 0
      ? tourism.slice(0, 3).map((item) => ({
          title: item.title,
          category: item.categoryLabel,
          description: item.excerpt || item.description,
          image: item.coverImage,
          href: `/turismo/${item.slug}`,
          location: item.location || item.address,
          featured: item.featured,
        }))
      : HOME_ATTRACTIONS.filter(
          (attraction) => attraction.featured !== false,
        );

  return (
    <section
      id="atrativos"
      className="bg-base-100 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Conheça o território"
            title="Um destino de muitas descobertas."
            description="Entre paisagens naturais, patrimônio histórico e comunidades que preservam suas tradições, cada lugar revela uma parte da identidade franciscana."
          />

          <Link
            href="/turismo"
            className="group inline-flex w-fit shrink-0 items-center gap-3 border-b border-accent pb-2 text-sm font-semibold text-primary"
          >
            Ver todos os atrativos
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        <div className="mt-12 flex flex-col gap-9 sm:grid sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {featuredAttractions.map((attraction, index) => (
            <AttractionCard
              key={attraction.href}
              attraction={attraction}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
