
import { Suspense } from "react";
import Link from "next/link";

import { DesktopNavigation } from "./desktop-navigation";
import { MobileNavigation } from "./mobile-navigation";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 h-[72px] border-b border-base-300/70 bg-base-100">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          aria-label="SFC — Página inicial"
          className="group flex shrink-0 flex-col justify-center"
        >
          <span className="font-display text-[30px] leading-none tracking-tight text-primary transition-colors group-hover:text-primary/80">
            SFC<span className="text-accent">.</span>
          </span>

          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.19em] text-base-content/60">
            A Joia do Recôncavo
          </span>
        </Link>

        <Suspense fallback={null}>
          <DesktopNavigation />
        </Suspense>

        <MobileNavigation />
      </div>
    </header>
  );
}
