import { PageIntro } from "@/components/public/sections";
import { ContentListing } from "@/components/public/content";
import { CULTURE_CONTENT } from "@/lib/data/portal-content";

export const metadata = {
  title: "Cultura",
  description:
    "Conheça as manifestações culturais, tradições e expressões de identidade de São Francisco do Conde.",
};

export default function CulturePage() {
  const publishedItems = CULTURE_CONTENT.filter(
    (item) => item.published
  );

  return (
    <>
      <PageIntro
        eyebrow="Identidade e pertencimento"
        title="Uma cultura que vive nas pessoas e nas comunidades."
        description="Conheça as manifestações, tradições, saberes e expressões culturais que fazem parte da identidade de São Francisco do Conde."
        image="/images/home/cultura-sfc.jpg"
        breadcrumb={[
          {
            label: "Cultura",
            href: "/cultura",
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
              Cultura viva
            </span>

            <h2 className="mt-4 font-display text-3xl leading-tight text-[#292A26] sm:text-4xl">
              Saberes, manifestações e tradições.
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#292A26]/65">
              Um espaço para conhecer e valorizar as expressões
              culturais do município, reconhecendo as pessoas e
              comunidades que mantêm esses saberes vivos.
            </p>
          </div>

          <ContentListing
            items={publishedItems}
            basePath="/cultura"
            emptyTitle="Nenhum conteúdo cultural encontrado"
          />
        </div>
      </section>
    </>
  );
}