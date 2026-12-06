
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Landmark } from "lucide-react";

import { PageIntro } from "@/components/public/sections";
import { HistorySection } from "@/components/public/history";
import { getHistoryPageData } from "@/lib/data";

export const metadata: Metadata = {
  title: "História e patrimônio",
  description:
    "Conheça a história, a memória, o patrimônio e a formação cultural de São Francisco do Conde, no Recôncavo Baiano.",
};

export default function HistoryPage() {
  const { sections } = getHistoryPageData();

  return (
    <>
      <PageIntro
        eyebrow="Memória e patrimônio"
        title="Conhecer o passado é compreender o território."
        description="Uma viagem pela formação histórica, pelas memórias, pelas referências culturais e pelo patrimônio de São Francisco do Conde."
        image="/images/home/patrimonio-sfc.jpg"
        breadcrumb={[
          {
            label: "História",
            href: "/historia",
          },
        ]}
      />

      {/* Apresentação */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-center md:gap-16">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#F3EDE1] text-[#173F38]">
            <BookOpen size={29} strokeWidth={1.4} />
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#173F38]">
              Uma leitura do território
            </span>

            <h2 className="mt-4 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl">
              História, memória e identidade caminham juntas.
            </h2>

            <p className="mt-5 max-w-3xl text-sm leading-8 text-[#292A26]/65 sm:text-base">
              Esta seção reúne diferentes perspectivas sobre a
              trajetória de São Francisco do Conde. A proposta é
              valorizar fontes históricas, registros documentais,
              pesquisas e, principalmente, as memórias das pessoas
              e comunidades do município.
            </p>
          </div>
        </div>
      </section>

      {/* Conteúdo editorial */}
      <div className="bg-[#F9F6F0]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          {sections.map((section) => (
            <HistorySection
              key={section.number}
              {...section}
            />
          ))}
        </div>
      </div>

      {/* Patrimônio */}
      <section className="bg-[#173F38] py-16 sm:py-20">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 text-[#D8B879]">
              <Landmark size={20} />

              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                Patrimônio cultural
              </span>
            </div>

            <h2 className="mt-5 font-display text-3xl leading-tight text-white sm:text-4xl">
              Descubra os lugares que guardam parte dessa história.
            </h2>

            <p className="mt-5 text-sm leading-7 text-white/65">
              Conheça os atrativos históricos e culturais do
              município e suas relações com a formação do território.
            </p>
          </div>

          <Link
            href="/turismo"
            className="btn h-13 min-h-13 shrink-0 border-0 bg-[#C49A50] px-7 text-sm font-semibold text-[#292A26] shadow-none hover:bg-[#D6AF6A]"
          >
            Explorar atrativos
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
