
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";

import { getHomepageData } from "@/lib/data";

export function HeroSection() {
  const { banners } = getHomepageData();
  const banner = banners[0];

  const title = banner?.title;
  const subtitle = banner?.subtitle;
  const description = banner?.description;

  return (
    <section
      id="top"
      className="relative isolate flex min-h-[620px] items-center overflow-hidden bg-primary sm:min-h-[700px] lg:min-h-[760px]"
    >
      {/* Imagens do banner */}
      {banner ? (
        <>
          <Image
            src={banner.image.url}
            alt={banner.image.alt}
            fill
            priority
            sizes="100vw"
            className={
              banner.mobileImage
                ? "hidden object-cover sm:block"
                : "object-cover"
            }
          />

          {banner.mobileImage && (
            <Image
              src={banner.mobileImage.url}
              alt={banner.mobileImage.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover sm:hidden"
            />
          )}
        </>
      ) : (
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/home/sfc-hero.jpg')",
          }}
        />
      )}

      {/* Camadas de contraste */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102E29]/95 via-[#173F38]/65 to-[#173F38]/15" />

      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#102E29]/55 via-transparent to-black/10" />

      <div className="mx-auto w-full max-w-[1280px] px-5 py-24 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <div className="mb-8 flex items-center gap-3">
            <span className="h-px w-10 bg-accent" />

            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/80 sm:text-xs">
              {subtitle || "Recôncavo Baiano · Bahia"}
            </span>
          </div>

          <h1 className="font-display text-5xl leading-[1.04] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[88px]">
            {title ? (
              title
            ) : (
              <>
                Onde a história
                <br />
                encontra a
                <br />
                <span className="italic text-[#D8B879]">
                  beleza da Bahia.
                </span>
              </>
            )}
          </h1>

          <p className="mt-8 max-w-xl text-sm leading-7 text-white/80 sm:text-base sm:leading-8">
            {description ||
              "Descubra São Francisco do Conde. Um território de ancestralidade, cultura, paisagens e histórias que atravessam gerações no coração do Recôncavo Baiano."}
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            {banner?.cta ? (
              <Link
                href={banner.cta.href}
                target={banner.cta.external ? "_blank" : undefined}
                rel={
                  banner.cta.external
                    ? "noopener noreferrer"
                    : undefined
                }
                className="btn h-13 min-h-13 border-0 bg-accent px-7 text-sm font-semibold text-base-content shadow-none hover:bg-[#D6AF6A]"
              >
                {banner.cta.label}
                <ArrowRight size={17} />
              </Link>
            ) : (
              <Link
                href="/turismo"
                className="btn h-13 min-h-13 border-0 bg-accent px-7 text-sm font-semibold text-base-content shadow-none hover:bg-[#D6AF6A]"
              >
                Explore o destino
                <ArrowRight size={17} />
              </Link>
            )}

            <Link
              href="/historia"
              className="btn h-13 min-h-13 border border-white/35 bg-white/5 px-7 text-sm font-medium text-white shadow-none backdrop-blur-sm hover:border-white hover:bg-white/10"
            >
              Conheça nossa história
            </Link>
          </div>
        </div>

        {/* Identificação do território */}
        <div className="mt-20 flex items-end justify-between border-t border-white/20 pt-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">
              Um lugar para descobrir
            </p>

            <p className="mt-2 font-display text-xl text-white sm:text-2xl">
              São Francisco do Conde
            </p>
          </div>

          <Link
            href="#atrativos"
            aria-label="Conheça os atrativos"
            className="hidden size-12 items-center justify-center rounded-full border border-white/35 text-white transition-colors hover:border-accent hover:bg-accent hover:text-base-content sm:flex"
          >
            <ArrowDown size={20} />
          </Link>
        </div>
      </div>
    </section>
  );
}
