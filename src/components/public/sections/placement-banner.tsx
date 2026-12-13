'use client'

import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import type { PortalBannerSource } from '@/types/banner-view'

interface PlacementBannerProps {
  banners: PortalBannerSource[]
  autoplay?: boolean
  sectionLabel: string
  contentId?: string
}

export function PlacementBanner({
  banners,
  autoplay = true,
  sectionLabel,
  contentId = 'conteudo'
}: PlacementBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const hasBanners = banners.length > 0
  const hasMultiple = banners.length > 1
  const banner = banners[activeIndex]

  useEffect(() => {
    if (!autoplay || !hasMultiple || paused) {
      return
    }

    const interval = window.setInterval(() => {
      setActiveIndex(current => (current + 1) % banners.length)
    }, 7000)

    return () => window.clearInterval(interval)
  }, [autoplay, banners.length, hasMultiple, paused])

  function showPrevious() {
    setActiveIndex(current => (current - 1 + banners.length) % banners.length)
  }

  function showNext() {
    setActiveIndex(current => (current + 1) % banners.length)
  }

  const alignment = banner?.alignment ?? 'left'

  const contentAlignment =
    alignment === 'center'
      ? 'mx-auto items-center text-center'
      : alignment === 'right'
        ? 'ml-auto items-end text-right'
        : 'mr-auto items-start text-left'

  const textWidth = alignment === 'center' ? 'mx-auto' : ''

  const cta = banner?.cta

  return (
    <section
      id='top'
      aria-roledescription={hasMultiple ? 'carousel' : undefined}
      aria-label={`Destaques de ${sectionLabel}`}
      className='relative isolate flex h-[440px] items-center overflow-hidden bg-[#173F38] sm:h-[540px] lg:h-[620px]'
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false)
        }
      }}>
      {banner ? (
        <div key={banner.id} className='absolute inset-0 z-0'>
          <Image
            src={banner.image.url}
            alt={banner.image.alt || banner.title}
            fill
            priority={activeIndex === 0}
            sizes='100vw'
            className={
              banner.mobileImage
                ? 'hidden object-cover sm:block'
                : 'object-cover'
            }
          />

          {banner.mobileImage && (
            <Image
              src={banner.mobileImage.url}
              alt={banner.mobileImage.alt || banner.title}
              fill
              priority={activeIndex === 0}
              sizes='100vw'
              className='object-cover sm:hidden'
            />
          )}
        </div>
      ) : (
        <div className='absolute inset-0 z-0 bg-[#173F38]' />
      )}

      <div className='absolute inset-0 z-10 bg-black/35' />

      <div
        className={`absolute inset-0 z-10 ${
          alignment === 'center'
            ? 'bg-gradient-to-r from-[#102E29]/65 via-[#173F38]/55 to-[#102E29]/65'
            : alignment === 'right'
              ? 'bg-gradient-to-l from-[#102E29]/95 via-[#173F38]/65 to-[#173F38]/15'
              : 'bg-gradient-to-r from-[#102E29]/95 via-[#173F38]/65 to-[#173F38]/15'
        }`}
      />

      <div className='absolute inset-0 z-10 bg-gradient-to-t from-[#102E29]/65 via-transparent to-black/15' />

      <div className='relative z-20 mx-auto w-full max-w-[1280px] px-5 py-20 sm:px-8 lg:px-10'>
        <div
          key={banner?.id ?? 'default-placement-banner'}
          className={`flex max-w-3xl flex-col ${contentAlignment}`}>
          <div className='mb-7 flex items-center gap-3 sm:mb-8'>
            {alignment !== 'right' && (
              <span className='h-px w-10 bg-[#D8B879]' />
            )}

            <span className='text-[10px] font-bold uppercase tracking-[0.25em] text-white/85 sm:text-xs'>
              {banner?.subtitle || sectionLabel}
            </span>

            {alignment === 'right' && (
              <span className='h-px w-10 bg-[#D8B879]' />
            )}
          </div>

          <h1 className='break-words font-display text-4xl leading-[1.04] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[80px]'>
            {banner?.title || sectionLabel}
          </h1>

          {banner?.description && (
            <p
              className={`mt-7 max-w-xl text-sm leading-7 text-white/85 sm:mt-8 sm:text-base sm:leading-8 ${textWidth}`}>
              {banner.description}
            </p>
          )}

          <div
            className={`mt-9 flex w-full flex-col gap-4 sm:w-auto sm:flex-row ${
              alignment === 'center'
                ? 'sm:justify-center'
                : alignment === 'right'
                  ? 'sm:justify-end'
                  : 'sm:justify-start'
            }`}>
            {cta?.label && cta?.href && (
              <Link
                href={cta.href}
                target={cta.external ? '_blank' : undefined}
                rel={cta.external ? 'noopener noreferrer' : undefined}
                className='btn h-13 min-h-13 border-0 bg-[#D8B879] px-7 text-sm font-semibold text-[#292A26] shadow-none hover:bg-[#D6AF6A]'>
                {cta.label}
                <ArrowRight size={17} />
              </Link>
            )}

            <Link
              href={`#${contentId}`}
              className='btn h-13 min-h-13 border border-white/40 bg-white/5 px-7 text-sm font-medium text-white shadow-none backdrop-blur-sm hover:border-white hover:bg-white/10'>
              Explorar {sectionLabel.toLocaleLowerCase('pt-BR')}
              <ArrowDown size={17} />
            </Link>
          </div>
        </div>
      </div>

      {hasMultiple && (
        <>
          <div className='absolute right-4 top-1/2 z-30 flex -translate-y-1/2 flex-col gap-2 sm:right-7'>
            <button
              type='button'
              onClick={showPrevious}
              aria-label='Banner anterior'
              className='flex size-10 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white backdrop-blur-sm transition hover:bg-white/20 sm:size-11'>
              <ArrowLeft size={19} />
            </button>

            <button
              type='button'
              onClick={showNext}
              aria-label='Próximo banner'
              className='flex size-10 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white backdrop-blur-sm transition hover:bg-white/20 sm:size-11'>
              <ArrowRight size={19} />
            </button>
          </div>

          <div className='absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 sm:bottom-7'>
            {banners.map((item, index) => (
              <button
                key={item.id}
                type='button'
                onClick={() => setActiveIndex(index)}
                aria-label={`Mostrar banner ${index + 1}: ${item.title}`}
                aria-current={index === activeIndex ? 'true' : undefined}
                className={`h-2.5 rounded-full transition-all ${
                  index === activeIndex
                    ? 'w-8 bg-[#D8B879]'
                    : 'w-2.5 bg-white/65 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
