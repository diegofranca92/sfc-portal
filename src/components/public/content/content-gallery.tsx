'use client'

import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import type { PortalGalleryImage } from '@/types/portal-view'

interface ContentGalleryProps {
  images: PortalGalleryImage[]
}

export function ContentGallery({ images }: ContentGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const hasImages = images.length > 0
  const isOpen = activeIndex !== null

  function closeGallery() {
    setActiveIndex(null)
  }

  function showPrevious() {
    setActiveIndex(current => {
      if (current === null) return null
      return (current - 1 + images.length) % images.length
    })
  }

  function showNext() {
    setActiveIndex(current => {
      if (current === null) return null
      return (current + 1) % images.length
    })
  }

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeGallery()
      }

      if (event.key === 'ArrowLeft') {
        showPrevious()
      }

      if (event.key === 'ArrowRight') {
        showNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, images.length])

  if (!hasImages) return null

  return (
    <section className='mt-14 min-w-0'>
      <div className='mb-6 flex items-center gap-3'>
        <Images size={19} className='text-[#173F38]' />

        <div>
          <span className='text-[10px] font-bold uppercase tracking-[0.2em] text-[#A75A42]'>
            Registros e momentos
          </span>

          <h2 className='mt-3 font-display text-2xl text-[#173F38] sm:text-3xl'>
            Galeria cultural
          </h2>

          <p className='mt-1 text-xs text-[#292A26]/55'>
            {images.length} {images.length === 1 ? 'imagem' : 'imagens'}
          </p>
        </div>
      </div>

      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4'>
        {images.map((image, index) => (
          <button
            key={`${image.src}-${index}`}
            type='button'
            onClick={() => setActiveIndex(index)}
            aria-label={`Ampliar imagem ${index + 1}`}
            className='group relative aspect-[4/3] min-w-0 overflow-hidden rounded-lg bg-[#173F38]/10 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#173F38]'>
            <img
              src={image.src}
              alt={image.alt}
              loading='lazy'
              className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
            />

            <span className='absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/25'>
              <span className='rounded-full bg-black/50 px-4 py-2 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100'>
                Ampliar imagem
              </span>
            </span>
          </button>
        ))}
      </div>

      {isOpen && activeIndex !== null && (
        <div
          className='fixed inset-0 z-[9999] flex flex-col bg-black/95'
          role='dialog'
          aria-modal='true'
          aria-label='Visualizador da galeria'
          onClick={closeGallery}>
          <div className='flex shrink-0 items-center justify-between gap-4 px-4 py-4 sm:px-8'>
            <span className='text-sm font-medium text-white/75'>
              {activeIndex + 1} / {images.length}
            </span>

            <button
              type='button'
              onClick={closeGallery}
              aria-label='Fechar galeria'
              className='flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20'>
              <X size={23} />
            </button>
          </div>

          <div
            className='relative flex min-h-0 flex-1 items-center justify-center px-3 pb-4 sm:px-16'
            onClick={event => event.stopPropagation()}>
            {images.length > 1 && (
              <button
                type='button'
                onClick={showPrevious}
                aria-label='Imagem anterior'
                className='absolute left-2 z-10 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-5 sm:size-14'>
                <ChevronLeft size={30} />
              </button>
            )}

            <img
              key={images[activeIndex].src}
              src={images[activeIndex].src}
              alt={images[activeIndex].alt}
              className='max-h-full max-w-full object-contain'
            />

            {images.length > 1 && (
              <button
                type='button'
                onClick={showNext}
                aria-label='Próxima imagem'
                className='absolute right-2 z-10 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-5 sm:size-14'>
                <ChevronRight size={30} />
              </button>
            )}
          </div>

          <div className='shrink-0 px-5 pb-6 pt-2 text-center'>
            {images[activeIndex].caption && (
              <p className='text-sm font-medium text-white'>
                {images[activeIndex].caption}
              </p>
            )}

            {images[activeIndex].credit && (
              <p className='mt-1 text-xs text-white/50'>
                Crédito: {images[activeIndex].credit}
              </p>
            )}

            {images.length > 1 && (
              <p className='mt-3 text-[10px] uppercase tracking-widest text-white/40'>
                Utilize as setas do teclado para navegar
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
