
"use client";

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ContentCarouselProps {
  children: ReactNode;
  label: string;
  className?: string;
}

export function ContentCarousel({
  children,
  label,
  className = "",
}: ContentCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const [canScrollPrevious, setCanScrollPrevious] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const items = Children.toArray(children);

  const updateNavigation = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const hasOverflow = track.scrollWidth > track.clientWidth + 2;

    setCanScrollPrevious(track.scrollLeft > 2);
    setCanScrollNext(
      hasOverflow &&
        track.scrollLeft + track.clientWidth < track.scrollWidth - 2,
    );
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateNavigation();

    track.addEventListener("scroll", updateNavigation, { passive: true });
    window.addEventListener("resize", updateNavigation);

    return () => {
      track.removeEventListener("scroll", updateNavigation);
      window.removeEventListener("resize", updateNavigation);
    };
  }, [updateNavigation, items.length]);

  const scroll = (direction: "previous" | "next") => {
    const track = trackRef.current;
    if (!track) return;

    const firstItem = track.children[0] as HTMLElement | undefined;
    const secondItem = track.children[1] as HTMLElement | undefined;

    if (!firstItem) return;

    const itemDistance = secondItem
      ? secondItem.offsetLeft - firstItem.offsetLeft
      : firstItem.offsetWidth;

    track.scrollBy({
      left: direction === "next" ? itemDistance : -itemDistance,
      behavior: "smooth",
    });
  };

  if (items.length === 0) return null;

  return (
    <div className={className}>
      <div
        ref={trackRef}
        role="region"
        aria-label={label}
        aria-roledescription="carrossel"
        className="
          flex gap-5 overflow-x-auto
          snap-x snap-mandatory
          scroll-smooth
          overscroll-x-contain
          pb-2
          [scrollbar-width:none]
          [&::-webkit-scrollbar]:hidden
        "
      >
        {items.map((item, index) => (
          <div
            key={index}
            className="
              min-w-0 shrink-0
              basis-full
              snap-start
              sm:basis-[calc((100%-1.25rem)/2)]
            "
          >
            {item}
          </div>
        ))}
      </div>

      {items.length > 1 && (
        <div className="mt-6 flex items-center justify-end gap-2">
          <span className="mr-auto text-xs text-base-content/50">
            Deslize para explorar
          </span>

          <button
            type="button"
            className="btn btn-circle btn-outline btn-sm"
            onClick={() => scroll("previous")}
            disabled={!canScrollPrevious}
            aria-label="Ver conteúdo anterior"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            className="btn btn-circle btn-outline btn-sm"
            onClick={() => scroll("next")}
            disabled={!canScrollNext}
            aria-label="Ver próximo conteúdo"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
