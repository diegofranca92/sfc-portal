
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

import { getHomepageData } from "@/lib/data/queries";
import { ContentCarousel } from "./content-carousel";

export async function CultureSection() {
  const { culture } = await getHomepageData();
  const groups = culture.slice(0, 9);

  if (!groups.length) return null;

  return (
    <section id="cultura" className="overflow-hidden bg-base-200 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 max-w-3xl">
          <span className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">
            <span className="h-px w-7 bg-primary" />
            Cultura e identidade
          </span>

          <h2 className="text-3xl font-bold tracking-tight text-base-content sm:text-4xl lg:text-5xl">
            Uma cidade feita de histórias, ritmos e tradições
          </h2>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-base-content/65">
            Conheça as manifestações culturais, os grupos e as pessoas
            que mantêm viva a identidade de São Francisco do Conde.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.7fr] lg:items-center lg:gap-14">
          <div className="relative">
            <div className="relative aspect-[5/4] overflow-hidden rounded-box bg-base-300">
              <img
                src="/images/home/cultura-sfc.jpg"
                alt="Expressões culturais de São Francisco do Conde"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">
                  Patrimônio imaterial
                </p>
                <p className="mt-2 text-2xl font-bold">
                  Cultura que atravessa gerações
                </p>
              </div>
            </div>

            <Link
              href="/cultura"
              className="btn btn-primary mt-5 w-fit"
            >
              Conheça nossa cultura
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="min-w-0">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-base-content">
                  Grupos e manifestações
                </h3>
                <p className="mt-1 text-sm text-base-content/60">
                  Expressões culturais do município
                </p>
              </div>

              <Link
                href="/cultura"
                className="link link-primary hidden text-sm font-semibold sm:inline"
              >
                Ver todos
              </Link>
            </div>

            <ContentCarousel label="Grupos e manifestações culturais">
              {groups.map((group) => (
                <Link
                  key={group.id}
                  href={`/cultura/${group.slug}`}
                  className="group block h-full"
                >
                  <article className="card h-full overflow-hidden border border-base-300 bg-base-100 shadow-sm transition-shadow hover:shadow-lg">
                    <figure className="aspect-[16/10] overflow-hidden bg-base-300">
                      {group.coverImage ? (
                        <img
                          src={group.coverImage}
                          alt={group.title}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-base-content/30">
                          Imagem indisponível
                        </div>
                      )}
                    </figure>

                    <div className="card-body gap-3 p-5">
                      <span className="badge badge-outline badge-primary w-fit">
                        {group.categoryLabel}
                      </span>

                      <h4 className="card-title text-lg">
                        {group.title}
                      </h4>

                      {group.location && (
                        <p className="flex items-center gap-2 text-xs text-base-content/55">
                          <MapPin size={14} />
                          {group.location}
                        </p>
                      )}

                      {group.excerpt && (
                        <p className="line-clamp-3 text-sm leading-relaxed text-base-content/65">
                          {group.excerpt}
                        </p>
                      )}

                      <div className="card-actions mt-2 justify-end">
                        <span className="btn btn-ghost btn-sm text-primary">
                          Conhecer
                          <ArrowUpRight size={16} />
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </ContentCarousel>
          </div>
        </div>
      </div>
    </section>
  );
}
