import { Suspense } from "react";

import {
  HeroSection,
  AttractionsSection,
  CultureSection,
  EventsSection,
  HistorySection,
  ExploreCta,
} from "@/components/public/home";

export default function HomePage() {
  return (
    <>
      <Suspense
        fallback={
          <section className="min-h-[620px] bg-primary sm:min-h-[700px] lg:min-h-[760px]" />
        }
      >
        <HeroSection />
      </Suspense>

      <Suspense
        fallback={
          <section className="min-h-[400px] px-4 py-16" />
        }
      >
        <AttractionsSection />
      </Suspense>

      <Suspense
        fallback={
          <section className="min-h-[400px] px-4 py-16" />
        }
      >
        <CultureSection />
      </Suspense>

      <Suspense
        fallback={
          <section className="min-h-[400px] px-4 py-16" />
        }
      >
        <EventsSection />
      </Suspense>

      <Suspense
        fallback={
          <section className="min-h-[300px] px-4 py-16" />
        }
      >
        <HistorySection />
      </Suspense>

      <ExploreCta />
    </>
  );
}