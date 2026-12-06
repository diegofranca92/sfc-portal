import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { SectionHeading } from "@/components/public/sections";
import { getHomepageData } from "@/lib/data/queries";

const FALLBACK_ITEMS = [
  {
    number: "01",
    title: "Manifestações populares",
    description:
      "Expressões culturais, celebrações e tradições que fazem parte da vida das comunidades.",
  },
  {
    number: "02",
    title: "Ancestralidade e memória",
    description:
      "Histórias, saberes e referências que ajudam a compreender a formação do Recôncavo.",
  },
  {
    number: "03",
    title: "Arte e identidade",
    description:
      "A força dos grupos culturais, artistas e mestres que mantêm a cultura viva no território.",
  },
];

export function CultureSection() {
  const { culture } = getHomepageData();

  const cultureItems =
    culture.length > 0
      ? culture.slice(0, 3).map((group, index) => ({
          number: String(index + 1).padStart(2, "0"),
          title: group.title,
          description:
            group.excerpt || group.description,
        }))
      : FALLBACK_ITEMS;

  return (
    <section className="overflow-hidden bg-heritage-sand py-20 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-14 lg:flex-row lg:items-center lg:gap-20">
          {/* Imagem */}
          <div className="relative w-full lg:w-[52%]">
            <div className="relative aspect-[4/5] overflow-hidden bg-primary sm:aspect-[5/4] lg:aspect-[4/5]">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `
                    linear-gradient(to top, rgba(16, 35, 30, 0.25), transparent),
                    url('/images/home/cultura-sfc.jpg')
                  `,
                }}
              />

              <div className="absolute bottom-6 left-6 max-w-xs border-l-2 border-accent pl-5 text-white">
                <p className="font-display text-2xl leading-tight sm:text-3xl">
                  Cultura que atravessa gerações.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -right-3 hidden bg-primary px-7 py-6 text-white sm:block md:-right-5">
              <span className="font-display text-3xl text-accent">
                SFC
              </span>

              <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-white/65">
                Identidade e pertencimento
              </p>
            </div>
          </div>

          {/* Conteúdo */}
          <div className="flex-1 lg:py-8">
            <SectionHeading
              eyebrow="Cultura viva"
              title="Um território feito de histórias, saberes e encontros."
              description="A identidade de São Francisco do Conde se manifesta nas pessoas, nas comunidades, nas tradições e nas expressões culturais que constroem sua história."
            />

            <div className="mt-10 divide-y divide-primary/15 border-y border-primary/15">
              {cultureItems.map((item) => (
                <div
                  key={item.number}
                  className="flex gap-5 py-6"
                >
                  <span className="pt-1 font-display text-xl text-heritage-terracotta">
                    {item.number}
                  </span>

                  <div>
                    <h3 className="font-display text-xl text-primary sm:text-2xl">
                      {item.title}
                    </h3>

                    <p className="mt-2 max-w-md text-sm leading-6 text-base-content/65">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/cultura"
              className="group mt-8 inline-flex items-center gap-3 text-sm font-semibold text-primary"
            >
              Conheça nossa cultura

              <span className="flex size-9 items-center justify-center rounded-full border border-primary/25 transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                <ArrowUpRight size={17} />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}