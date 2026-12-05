import type { Metadata } from "next";

import { PageIntro } from "@/components/public/sections";
import { EventsList } from "@/components/public/events";
import { getPublishedEvents } from "@/lib/data/events";

export const metadata: Metadata = {
  title: "Eventos",
  description:
    "Acompanhe a agenda cultural, as celebrações e os eventos de São Francisco do Conde, Bahia.",
};

export default function EventsPage() {
  const events = getPublishedEvents();

  return (
    <>
      <PageIntro
        eyebrow="Agenda cultural"
        title="Encontros que movimentam o território."
        description="Acompanhe celebrações, manifestações populares, atividades culturais e eventos que fazem parte da vida de São Francisco do Conde."
        image="/images/home/cultura-sfc.jpg"
        breadcrumb={[
          {
            label: "Eventos",
            href: "/eventos",
          },
        ]}
      />

      <section
        id="conteudo"
        className="bg-[#F9F6F0] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1000px] px-5 sm:px-8">
          <div className="mb-12">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#173F38]">
              O que acontece por aqui
            </span>

            <h2 className="mt-4 font-display text-3xl text-[#292A26] sm:text-4xl">
              Próximos eventos
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#292A26]/65">
              Consulte as próximas atividades e programe-se para
              conhecer as experiências culturais do município.
            </p>
          </div>

          <EventsList events={events} />
        </div>
      </section>
    </>
  );
}