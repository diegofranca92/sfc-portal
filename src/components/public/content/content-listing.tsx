"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

import type { PortalContent } from "@/lib/data/portal-content";
import { ContentCard } from "./content-card";

interface ContentListingProps {
  items: PortalContent[];
  basePath: string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function ContentListing({
  items,
  basePath,
  emptyTitle = "Nenhum conteúdo encontrado",
  emptyDescription = "Tente alterar sua busca ou selecionar outra categoria.",
}: ContentListingProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("todas");

  const categories = useMemo(() => {
    return Array.from(
      new Map(
        items.map((item) => [
          item.category,
          {
            value: item.category,
            label: item.categoryLabel,
          },
        ])
      ).values()
    );
  }, [items]);

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");

    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === "todas" ||
        item.category === selectedCategory;

      const searchableText = [
        item.title,
        item.excerpt,
        item.description,
        item.categoryLabel,
      ]
        .join(" ")
        .toLocaleLowerCase("pt-BR");

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [items, search, selectedCategory]);

  function clearFilters() {
    setSearch("");
    setSelectedCategory("todas");
  }

  return (
    <div>
      {/* Busca e filtros */}
      <div className="mb-10 flex flex-col gap-5 border-b border-[#173F38]/15 pb-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#173F38]/50"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar conteúdo..."
            aria-label="Buscar conteúdo"
            className="h-12 w-full rounded-sm border border-[#173F38]/15 bg-white pl-12 pr-4 text-sm text-[#292A26] outline-none transition-colors placeholder:text-[#292A26]/40 focus:border-[#173F38]"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#292A26]/55">
            <SlidersHorizontal size={15} />
            Categorias
          </span>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("todas")}
              aria-pressed={selectedCategory === "todas"}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                selectedCategory === "todas"
                  ? "border-[#173F38] bg-[#173F38] text-white"
                  : "border-[#173F38]/20 bg-transparent text-[#173F38] hover:bg-[#173F38]/5"
              }`}
            >
              Todas
            </button>

            {categories.map((category) => (
              <button
                key={category.value}
                type="button"
                onClick={() => setSelectedCategory(category.value)}
                aria-pressed={selectedCategory === category.value}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  selectedCategory === category.value
                    ? "border-[#173F38] bg-[#173F38] text-white"
                    : "border-[#173F38]/20 bg-transparent text-[#173F38] hover:bg-[#173F38]/5"
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Resultado */}
      <div className="mb-7 flex items-center justify-between gap-4">
        <p className="text-sm text-[#292A26]/60">
          <strong className="text-[#173F38]">
            {filteredItems.length}
          </strong>{" "}
          {filteredItems.length === 1 ? "resultado" : "resultados"}
        </p>

        {(search || selectedCategory !== "todas") && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#A75A42] hover:underline"
          >
            <X size={14} />
            Limpar filtros
          </button>
        )}
      </div>

      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <ContentCard
              key={item.id}
              item={item}
              basePath={basePath}
            />
          ))}
        </div>
      ) : (
        <div className="flex min-h-[280px] flex-col items-center justify-center border border-dashed border-[#173F38]/20 px-6 text-center">
          <Search size={30} className="text-[#173F38]/35" />

          <h2 className="mt-5 font-display text-2xl text-[#173F38]">
            {emptyTitle}
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-[#292A26]/60">
            {emptyDescription}
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 text-sm font-semibold text-[#173F38] underline underline-offset-4"
          >
            Limpar busca
          </button>
        </div>
      )}
    </div>
  );
}