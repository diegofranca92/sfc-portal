import Link from "next/link";
import { ArrowUpRight, Landmark } from "lucide-react";

import { SectionHeading } from "@/components/public/sections";

export function HistorySection() {
  return (
    <section className="overflow-hidden bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-20">
          {/* Conteúdo editorial */}
          <div className="flex-1">
            <SectionHeading
              eyebrow="Memória e patrimônio"
              title="Uma história que faz parte da formação da Bahia."
              description="São Francisco do Conde guarda marcas de diferentes períodos da história do Recôncavo. Conhecer esse passado também é compreender as pessoas, os territórios e as culturas que construíram o município."
            />

            <div className="mt-9 flex items-start gap-4 border-l-2 border-[#C49A50] py-1 pl-5">
              <Landmark
                size={22}
                strokeWidth={1.5}
                className="mt-1 shrink-0 text-[#173F38]"
              />

              <div>
                <h3 className="font-display text-xl text-[#173F38]">
                  Patrimônio, memória e identidade
                </h3>

                <p className="mt-2 text-sm leading-7 text-[#292A26]/65">
                  Igrejas, edificações históricas, antigos engenhos,
                  paisagens e memórias comunitárias ajudam a contar
                  a trajetória do território.
                </p>
              </div>
            </div>

            <Link
              href="/historia"
              className="group mt-9 inline-flex items-center gap-3 text-sm font-semibold text-[#173F38]"
            >
              Conheça nossa história

              <span className="flex size-10 items-center justify-center rounded-full border border-[#173F38]/20 transition-all group-hover:border-[#173F38] group-hover:bg-[#173F38] group-hover:text-white">
                <ArrowUpRight size={18} />
              </span>
            </Link>
          </div>

          {/* Imagem */}
          <div className="relative w-full lg:w-[48%]">
            <div className="relative aspect-[5/4] overflow-hidden bg-[#E5DCCB] sm:aspect-[4/3]">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
                style={{
                  backgroundImage:
                    "url('/images/home/patrimonio-sfc.jpg')",
                }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#173F38]/45 via-transparent to-transparent" />

              <div className="absolute bottom-6 left-6 right-6">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
                  São Francisco do Conde · Bahia
                </span>

                <p className="mt-2 font-display text-2xl text-white sm:text-3xl">
                  O passado também vive no presente.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 hidden h-24 w-24 items-center justify-center border-4 border-white bg-[#C49A50] sm:flex">
              <Landmark
                size={35}
                strokeWidth={1.2}
                className="text-[#292A26]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}