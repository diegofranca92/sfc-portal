import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

import type { PortalContent } from "@/lib/data/portal-content";

interface ContentCardProps {
  item: PortalContent;
  basePath: string;
}

export function ContentCard({
  item,
  basePath,
}: ContentCardProps) {
  return (
    <article className="group min-w-0">
      <Link
        href={`${basePath}/${item.slug}`}
        aria-label={`Conheça ${item.title}`}
        className="block"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-[#E5DCCB]">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{
              backgroundImage: `
                linear-gradient(to top, rgba(16, 35, 30, 0.45), transparent 60%),
                url('${item.coverImage}')
              `,
            }}
          />

          <span className="absolute left-4 top-4 rounded-full border border-white/30 bg-[#173F38]/70 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.13em] text-white backdrop-blur-sm">
            {item.categoryLabel}
          </span>

          <span className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-[#F9F6F0] text-[#173F38] transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRight size={18} />
          </span>
        </div>

        <div className="pt-5">
          <h2 className="font-display text-2xl leading-tight text-[#292A26] transition-colors group-hover:text-[#173F38] sm:text-3xl">
            {item.title}
          </h2>

          {item.location && (
            <div className="mt-3 flex items-center gap-2 text-xs text-[#292A26]/50">
              <MapPin size={13} />
              <span>{item.location}</span>
            </div>
          )}

          <p className="mt-4 text-sm leading-7 text-[#292A26]/65">
            {item.excerpt}
          </p>

          <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#173F38]">
            Saiba mais
            <ArrowUpRight size={14} />
          </span>
        </div>
      </Link>
    </article>
  );
}