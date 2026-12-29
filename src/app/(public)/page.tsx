
import { Suspense } from 'react'

import {
  AttractionsSection,
  CultureSection,
  EventsSection,
  ExploreCta,
  HeroSection,
  HistorySection
} from '@/components/public/home'

import { GuideBlogSection } from '@/components/public/home/guide-blog-section'

export default function HomePage() {
  return (
    <>
      <Suspense
        fallback={
          <section className='min-h-[620px] bg-primary sm:min-h-[700px] lg:min-h-[760px]' />
        }
      >
        <HeroSection />
      </Suspense>

      <Suspense
        fallback={
          <section className='min-h-[500px] bg-base-100 py-16 sm:py-20 lg:py-24' />
        }
      >
        <AttractionsSection />
      </Suspense>

      <Suspense
        fallback={
          <section className='min-h-[500px] bg-base-200 py-16 sm:py-20 lg:py-24' />
        }
      >
        <CultureSection />
      </Suspense>

      <Suspense
        fallback={
          <section className='min-h-[500px] bg-base-100 py-16 sm:py-20 lg:py-24' />
        }
      >
        <EventsSection />
      </Suspense>

      <Suspense
        fallback={<section className='min-h-[300px] px-4 py-16' />}
      >
        <HistorySection />
      </Suspense>

      <GuideBlogSection />

      <ExploreCta />
    </>
  )
}
