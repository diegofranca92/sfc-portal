import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function ExploreCta() {
  return (
    <section className="bg-base-100 px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
      <div className="relative mx-auto max-w-[1280px] overflow-hidden bg-primary px-7 py-16 sm:px-12 sm:py-20 lg:px-20">
        {/* Elementos decorativos */}
        <div className="pointer-events-none absolute -right-20 -top-32 size-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-5 -top-16 size-64 rounded-full border border-white/10" />

        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.22em] text-accent">
            <span className="h-px w-8 bg-accent" />
            Sua próxima descoberta
          </span>

          <h2 className="mt-6 font-display text-4xl leading-tight text-white sm:text-5xl lg:text-6xl">
            São Francisco do Conde espera por você.
          </h2>

          <p className="mt-6 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
            Explore nossos lugares, conheça nossas histórias e
            descubra as experiências que fazem deste território
            um lugar único no Recôncavo Baiano.
          </p>

          <Link
            href="/turismo"
            className="btn mt-9 h-13 min-h-13 border-0 bg-accent px-7 text-sm font-semibold text-base-content shadow-none hover:bg-[#D6AF6A]"
          >
            Comece a explorar
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}