'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import type { MediaAsset } from '@/types/content'

interface EventGalleryProps {
  images: MediaAsset[]
  eventTitle: string
}

export function EventGallery({ images, eventTitle }: EventGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const isOpen = activeIndex !== null
  const activeImage = activeIndex !== null ? images[activeIndex] : null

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

  if (images.length === 0) return null

  return (
    <>
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
        {images.map((image, index) => (
          <button
            key={`${image.fileId || image.url}-${index}`}
            type='button'
            onClick={() => setActiveIndex(index)}
            aria-label={`Ampliar imagem ${index + 1} da galeria`}
            className='group relative aspect-square cursor-zoom-in overflow-hidden bg-[#173F38]/5'>
            <img
              src={image.url}
              alt={image.alt || `${eventTitle} - imagem ${index + 1}`}
              className='h-full w-full object-cover transition duration-500 group-hover:scale-105'
            />

            <span className='absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/25'>
              <span className='rounded-full bg-black/50 px-3 py-2 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100'>
                Ampliar imagem
              </span>
            </span>
          </button>
        ))}
      </div>

      {isOpen && activeImage && (
        <div
          className='fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-4 sm:p-8'
          role='dialog'
          aria-modal='true'
          aria-label='Galeria de imagens do evento'
          onClick={closeGallery}>
          <button
            type='button'
            onClick={closeGallery}
            aria-label='Fechar galeria'
            className='absolute right-4 top-4 z-20 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20'>
            <X size={23} />
          </button>

          {images.length > 1 && (
            <>
              <button
                type='button'
                onClick={event => {
                  event.stopPropagation()
                  showPrevious()
                }}
                aria-label='Imagem anterior'
                className='absolute left-3 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-6'>
                <ChevronLeft size={28} />
              </button>

              <button
                type='button'
                onClick={event => {
                  event.stopPropagation()
                  showNext()
                }}
                aria-label='Próxima imagem'
                className='absolute right-3 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-6'>
                <ChevronRight size={28} />
              </button>
            </>
          )}

          <div
            className='flex max-h-full w-full max-w-6xl flex-col items-center'
            onClick={event => event.stopPropagation()}>
            <div className='flex min-h-0 w-full flex-1 items-center justify-center'>
              <img
                src={activeImage.url}
                alt={activeImage.alt || eventTitle}
                className='max-h-[75vh] max-w-full object-contain'
              />
            </div>

            <div className='mt-5 w-full text-center text-white'>
              {activeImage.caption && (
                <p className='text-sm font-medium sm:text-base'>
                  {activeImage.caption}
                </p>
              )}

              {activeImage.credit && (
                <p className='mt-1 text-xs text-white/60'>
                  Crédito: {activeImage.credit}
                </p>
              )}

              <p className='mt-3 text-xs text-white/50'>
                {activeIndex! + 1} / {images.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
