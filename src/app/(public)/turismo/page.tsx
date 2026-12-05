import { PageIntro } from "@/components/public/sections";
import { ContentListing } from "@/components/public/content";
import { TOURISM_CONTENT } from "@/lib/data/portal-content";

export const metadata = {
  title: "Turismo",
  description:
    "Conheça os atrativos naturais, históricos e culturais de São Francisco do Conde, Bahia.",
};

export default function TourismPage() {
  const publishedItems = TOURISM_CONTENT.filter(
    (item) => item.published
  );

  return (
    <>
      <PageIntro
        eyebrow="Descubra São Francisco do Conde"
        title="Um território de experiências e descobertas."
        description="Conheça nossas paisagens, ilhas, lugares históricos e outros atrativos que revelam a diversidade do Recôncavo Baiano."
        image="/images/home/sfc-hero.jpg"
        breadcrumb={[
          {
            label: "Turismo",
            href: "/turismo",
          },
        ]}
      />

      <section
        id="conteudo"
        className="bg-[#F9F6F0] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="mb-12 max-w-2xl">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#173F38]">
              Lugares para conhecer
            </span>

            <h2 className="mt-4 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl">
              Explore os atrativos do município.
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#292A26]/65">
              Utilize a busca e os filtros para encontrar lugares,
              paisagens e referências históricas do território.
            </p>
          </div>

          <ContentListing
            items={publishedItems}
            basePath="/turismo"
            emptyTitle="Nenhum atrativo encontrado"
          />
        </div>
      </section>
    </>
  );
}