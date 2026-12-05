"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { PUBLIC_NAVIGATION } from "@/lib/constants/site";
import { cn } from "@/lib/utils";

export function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  function closeMenu() {
    setIsOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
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
        aria-controls={isOpen ? "mobile-navigation" : undefined}
        onClick={() => setIsOpen((current) => !current)}
        className={cn(
          "btn btn-square border-0 lg:hidden",
          isOpen
            ? "bg-[#173F38] text-white hover:bg-[#244A68]"
            : "bg-transparent text-[#173F38] hover:bg-[#173F38]/10"
        )}
      >
        {isOpen ? (
          <X size={23} strokeWidth={1.8} />
        ) : (
          <Menu size={23} strokeWidth={1.8} />
        )}
      </button>

      {isOpen && (
        <div
          id="mobile-navigation"
          className="fixed inset-x-0 bottom-0 top-[72px] z-[60] flex flex-col overflow-y-auto bg-[#F9F6F0] text-[#292A26] shadow-[0_20px_40px_rgba(0,0,0,0.15)] lg:hidden"
        >
          <div className="mx-auto flex min-h-full w-full max-w-[1280px] flex-1 flex-col px-6 pb-8 pt-8 sm:px-8">
            <div className="mb-7">
              <span className="inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#173F38]/65">
                <span className="h-px w-7 bg-[#C49A50]" />
                Explore o território
              </span>

              <p className="mt-3 font-display text-2xl text-[#173F38]">
                São Francisco do Conde
              </p>
            </div>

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
                    onClick={closeMenu}
                    className={cn(
                      "flex min-h-[64px] items-center justify-between border-b border-[#173F38]/15 py-4 transition-colors",
                      isActive
                        ? "text-[#173F38]"
                        : "text-[#292A26] hover:text-[#173F38]"
                    )}
                  >
                    <span className="flex items-center gap-4">
                      <span className="w-5 text-[10px] font-semibold text-[#A75A42]">
                        0{index + 1}
                      </span>

                      <span className="font-display text-2xl">
                        {item.label}
                      </span>
                    </span>

                    <ArrowUpRight
                      size={19}
                      className={cn(
                        "shrink-0 transition-all",
                        isActive
                          ? "translate-x-0 opacity-100"
                          : "-translate-x-1 opacity-35"
                      )}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-[#173F38]/15 pt-7">
              <p className="font-display text-xl text-[#173F38]">
                SFC<span className="text-[#C49A50]">.</span>
              </p>

              <p className="mt-2 max-w-xs text-sm leading-6 text-[#292A26]/65">
                História, cultura e experiências no coração do
                Recôncavo Baiano.
              </p>

              <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#173F38]/50">
                Bahia · Brasil
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}