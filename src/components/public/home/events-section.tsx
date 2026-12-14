import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

import { getPublishedEvents } from '@/lib/data/events'
import { EventsAgenda } from './events-agenda'

export async function EventsSection() {
  const events = await getPublishedEvents()

  return (
    <section id='eventos' className='bg-base-100 py-16 sm:py-20 lg:py-24'>
      <div className='mx-auto max-w-7xl px-5 sm:px-8 lg:px-10'>
        <div className='mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
          <div className='max-w-2xl'>
            <span className='mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary'>
              <span className='h-px w-7 bg-primary' />
              Acontece em SFC
            </span>

            <h2 className='text-3xl font-bold tracking-tight text-base-content sm:text-4xl lg:text-5xl'>
              Agenda cultural e eventos
            </h2>

            <p className='mt-4 max-w-xl text-base leading-relaxed text-base-content/65'>
              Acompanhe festas, encontros, celebrações e atividades que
              movimentam São Francisco do Conde.
            </p>
          </div>

          <Link
            href='/eventos'
            className='btn btn-outline btn-primary btn-sm w-fit'>
            Todos os eventos
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {events.length > 0 ? (
          <EventsAgenda events={events} />
        ) : (
          <div className='rounded-box border border-base-300 bg-base-200/40 px-6 py-12 text-center'>
            <p className='font-semibold'>Ainda não há eventos publicados.</p>
            <p className='mt-2 text-sm text-base-content/60'>
              Em breve, novidades na agenda cultural de SFC.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
