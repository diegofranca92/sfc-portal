import Link from "next/link";
import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";

import { SectionHeading } from "@/components/public/sections";

export function EventsSection() {
  return (
    <section
      id="eventos"
      className="bg-[#F9F6F0] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Agenda cultural"
            title="A vida cultural acontece o ano inteiro."
            description="Celebrações, encontros, manifestações populares e eventos que movimentam São Francisco do Conde."
          />

          <Link
            href="/eventos"
            className="group inline-flex w-fit shrink-0 items-center gap-3 border-b border-[#C49A50] pb-2 text-sm font-semibold text-[#173F38]"
          >
            Acessar agenda
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        <div className="mt-12 overflow-hidden rounded-sm border border-[#173F38]/10 bg-white">
          <div className="flex flex-col md:flex-row">
            <div className="flex min-h-[230px] items-center justify-center bg-[#173F38] p-8 md:w-[38%]">
              <div className="text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-full border border-white/20 text-[#D8B879]">
                  <CalendarDays size={28} strokeWidth={1.4} />
                </div>

                <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">
                  Agenda SFC
                </p>

                <h3 className="mt-2 font-display text-3xl text-white">
                  Cultura em movimento
                </h3>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-center p-7 sm:p-10">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F3EDE1] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#173F38]">
                <Sparkles size={13} />
                Em construção
              </span>

              <h3 className="mt-5 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl">
                Acompanhe o que acontece no nosso território.
              </h3>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#292A26]/65">
                Em breve, você poderá consultar aqui a programação
                cultural, festas populares, eventos comunitários e
                outras experiências de São Francisco do Conde.
              </p>

              <Link
                href="/eventos"
                className="group mt-7 inline-flex w-fit items-center gap-3 text-sm font-semibold text-[#173F38]"
              >
                Conhecer a agenda
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}