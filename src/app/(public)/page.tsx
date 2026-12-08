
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

      <AttractionsSection />

      <CultureSection />

      <EventsSection />

      <HistorySection />

      <ExploreCta />
    </>
  );
}
