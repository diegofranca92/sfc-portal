import type { Metadata } from 'next'
import { Suspense } from 'react'

import { EventsHeroSection } from '@/components/public/events/events-hero-section'
import { EventsList } from '@/components/public/events/events-list'
import { getPublishedEvents, getUpcomingOccurrences } from '@/lib/data/events'

export const metadata: Metadata = {
  title: 'Eventos | São Francisco do Conde',
  description:
    'Confira festas, encontros, celebrações e eventos em São Francisco do Conde, Bahia.'
}

async function EventsContent() {
  const events = await getPublishedEvents()

  const items = events
    .flatMap(event =>
      getUpcomingOccurrences(event)
        .filter(occurrence => occurrence.status === 'scheduled')
        .map(occurrence => ({
          event,
          occurrence
        }))
    )
    .sort(
      (a, b) =>
        new Date(a.occurrence.startsAt).getTime() -
        new Date(b.occurrence.startsAt).getTime()
    )

  return (
    <section id='agenda' className='bg-[#F9F6F0] py-16 sm:py-20'>
      <div className='mx-auto max-w-7xl px-5 sm:px-8 lg:px-10'>
        <div className='mb-10 max-w-2xl'>
          <span className='mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#C49A50]'>
            <span className='h-px w-7 bg-[#C49A50]' />
            Agenda de São Francisco do Conde
          </span>

          <h2 className='font-display text-3xl leading-tight text-[#173F38] sm:text-4xl lg:text-5xl'>
            Eventos e celebrações
          </h2>

          <p className='mt-4 leading-7 text-[#292A26]/65'>
            Acompanhe as festas populares, manifestações culturais, encontros e
            atividades que movimentam o município.
          </p>
        </div>

        <EventsList items={items} />
      </div>
    </section>
  )
}

export default function EventsPage() {
  return (
    <>
      <Suspense
        fallback={
          <section className='min-h-[620px] bg-primary sm:min-h-[700px] lg:min-h-[760px]' />
        }>
        <EventsHeroSection />
      </Suspense>

      <Suspense
        fallback={<section className='min-h-[500px] bg-[#F9F6F0] py-16' />}>
        <EventsContent />
      </Suspense>
    </>
  )
}
