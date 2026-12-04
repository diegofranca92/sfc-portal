import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

import type { Attraction } from "@/lib/data/home";

interface AttractionCardProps {
  attraction: Attraction;
  index: number;
}

export function AttractionCard({
  attraction,
  index,
}: AttractionCardProps) {
  return (
    <article className="group min-w-0">
      <Link
        href={attraction.href}
        className="block"
        aria-label={`Conheça ${attraction.title}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-base-300">
          {/* Fotografia */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{
              backgroundImage: `
                linear-gradient(to top, rgba(16, 35, 30, 0.55), transparent 55%),
                url('${attraction.image}')
              `,
            }}
          />

          {/* Número */}
          <span className="absolute left-5 top-5 font-display text-3xl text-white/80">
            0{index + 1}
          </span>

          {/* Categoria */}
          <span className="absolute bottom-5 left-5 rounded-full border border-white/30 bg-black/15 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm">
            {attraction.category}
          </span>

          {/* Ícone */}
          <span className="absolute right-5 top-5 flex size-10 items-center justify-center rounded-full bg-white text-primary transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRight size={19} />
          </span>
        </div>

        <div className="flex items-start justify-between gap-4 pt-5">
          <div className="min-w-0">
            <h3 className="font-display text-2xl leading-tight text-base-content transition-colors group-hover:text-primary sm:text-3xl">
              {attraction.title}
            </h3>

            {attraction.location && (
              <div className="mt-3 flex items-center gap-2 text-xs text-base-content/50">
                <MapPin size={13} />
                <span>{attraction.location}</span>
              </div>
            )}

            <p className="mt-4 text-sm leading-6 text-base-content/65">
              {attraction.description}
            </p>
          </div>
        </div>
      </Link>
    </article>
  );
}