import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface PageIntroProps {
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
  breadcrumb?: {
    label: string;
    href: string;
  }[];
}

export function PageIntro({
  eyebrow,
  title,
  description,
  image,
  breadcrumb = [],
}: PageIntroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-[#173F38]">
      {image && (
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center opacity-35"
          style={{ backgroundImage: `url('${image}')` }}
        />
      )}

      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102E29] via-[#173F38]/95 to-[#173F38]/65" />

      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        {breadcrumb.length > 0 && (
          <nav
            aria-label="Trilha de navegação"
            className="mb-10 flex flex-wrap items-center gap-2 text-xs text-white/55"
          >
            <Link href="/" className="transition-colors hover:text-white">
              Início
            </Link>

            {breadcrumb.map((item) => (
              <span key={item.href} className="contents">
                <span aria-hidden="true">/</span>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </span>
            ))}
          </nav>
        )}

        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#D8B879] sm:text-xs">
            <span className="h-px w-8 bg-[#C49A50]" />
            {eyebrow}
          </span>

          <h1 className="mt-6 font-display text-5xl leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
            {title}
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
            {description}
          </p>

          <Link
            href="#conteudo"
            className="mt-9 inline-flex items-center gap-3 text-sm font-semibold text-white transition-colors hover:text-[#D8B879]"
          >
            Explore esta seção
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}