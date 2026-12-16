import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'

import { DesktopNavigation } from './desktop-navigation'
import { MobileNavigation } from './mobile-navigation'

export function PublicHeader() {
  return (
    <header className='sticky top-0 z-50 h-[72px] border-b border-base-300/70 bg-base-100'>
      <div className='mx-auto flex h-full max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-10'>
        <Link
          href='/'
          aria-label='SFC — Página inicial'
          className='flex shrink-0 items-center transition-opacity hover:opacity-80'>
          <Image
            src='/logo.png'
            alt='SFC — A Joia do Recôncavo'
            width={250}
            height={70}
            priority
            className='h-[75px] w-auto object-contain sm:h-[75px]'
          />
        </Link>

        <Suspense fallback={null}>
          <DesktopNavigation />
        </Suspense>

        <MobileNavigation />
      </div>
    </header>
  )
}
