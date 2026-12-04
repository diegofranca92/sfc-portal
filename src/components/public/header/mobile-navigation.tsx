
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Menu, X, ArrowUpRight } from "lucide-react";

import { PUBLIC_NAVIGATION } from "@/lib/constants/site";
import { cn } from "@/lib/utils";

export function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        onClick={() => setIsOpen((current) => !current)}
        className="btn btn-ghost btn-square lg:hidden"
      >
        {isOpen ? (
          <X size={23} strokeWidth={1.7} />
        ) : (
          <Menu size={23} strokeWidth={1.7} />
        )}
      </button>

      {isOpen && (
        <div
          className="fixed inset-x-0 bottom-0 top-[72px] z-40 bg-base-100 lg:hidden"
          id="mobile-navigation"
        >
          <div className="flex h-full flex-col px-6 pb-8 pt-8">
            <span className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-primary/65">
              Explore São Francisco do Conde
            </span>

            <nav
              aria-label="Navegação mobile"
              className="flex flex-col"
            >
              {PUBLIC_NAVIGATION.map((item, index) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between border-b border-base-300 py-5 font-display text-2xl transition-colors",
                      isActive
                        ? "text-primary"
                        : "text-base-content hover:text-primary"
                    )}
                  >
                    <span>{item.label}</span>

                    <ArrowUpRight
                      size={19}
                      className={cn(
                        "transition-opacity",
                        isActive ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-base-300 pt-6">
              <p className="font-display text-xl text-primary">
                SFC — A Joia do Recôncavo
              </p>

              <p className="mt-2 text-sm text-base-content/60">
                História, cultura e experiências no Recôncavo Baiano.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
