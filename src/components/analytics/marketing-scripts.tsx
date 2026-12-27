'use client'

import { useEffect, useState } from 'react'

type CookieConsent = 'accepted' | 'rejected' | 'unknown'

const CONSENT_STORAGE_KEY = 'sfc-cookie-consent'

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    clarity?: ((...args: unknown[]) => void) & {
      q?: unknown[][]
    }
  }
}

function loadGoogleTagManager() {
  if (!GTM_ID || document.getElementById('google-tag-manager')) {
    return
  }

  window.dataLayer = window.dataLayer || []

  window.gtag = (...args: unknown[]) => {
    window.dataLayer?.push(args)
  }

  // Consent Mode: estado inicial e atualização após aceitação.
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  })

  window.gtag('consent', 'update', {
    analytics_storage: 'granted',
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted'
  })

  window.dataLayer.push({
    'gtm.start': new Date().getTime(),
    event: 'gtm.js'
  })

  const script = document.createElement('script')

  script.id = 'google-tag-manager'
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`

  document.head.appendChild(script)
}

function loadMicrosoftClarity() {
  if (!CLARITY_ID || document.getElementById('microsoft-clarity')) {
    return
  }

  const clarityFunction = ((...args: unknown[]) => {
    clarityFunction.q?.push(args)
  }) as NonNullable<Window['clarity']>

  clarityFunction.q = []

  window.clarity = clarityFunction

  const script = document.createElement('script')

  script.id = 'microsoft-clarity'
  script.async = true
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`

  document.head.appendChild(script)
}

function loadGoogleAdSense() {
  if (!ADSENSE_CLIENT || document.getElementById('google-adsense')) {
    return
  }

  const script = document.createElement('script')

  script.id = 'google-adsense'
  script.async = true
  script.crossOrigin = 'anonymous'
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`

  document.head.appendChild(script)
}

export function MarketingScripts() {
  const [consent, setConsent] = useState<CookieConsent>('unknown')
  const [showBanner, setShowBanner] = useState(false)

  useEffect(() => {
    const savedConsent = localStorage.getItem(CONSENT_STORAGE_KEY)

    if (savedConsent === 'accepted' || savedConsent === 'rejected') {
      setConsent(savedConsent)
      return
    }

    setShowBanner(true)
  }, [])

  useEffect(() => {
    if (consent !== 'accepted') {
      return
    }

    loadGoogleTagManager()
    loadMicrosoftClarity()
    loadGoogleAdSense()
  }, [consent])

  useEffect(() => {
    function handleOpenPreferences() {
      setShowBanner(true)
    }

    window.addEventListener(
      'sfc:open-cookie-preferences',
      handleOpenPreferences
    )

    return () => {
      window.removeEventListener(
        'sfc:open-cookie-preferences',
        handleOpenPreferences
      )
    }
  }, [])

  function saveConsent(value: Exclude<CookieConsent, 'unknown'>) {
    localStorage.setItem(CONSENT_STORAGE_KEY, value)

    if (value === 'rejected' && window.gtag) {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      })
    }

    setConsent(value)
    setShowBanner(false)
  }

  return (
    <>
      {/* AVISO DE CONSENTIMENTO */}
      {showBanner && (
        <div
          role='dialog'
          aria-label='Preferências de cookies'
          aria-modal='false'
          className='fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-2xl rounded-xl border border-base-300 bg-base-100 p-4 shadow-2xl sm:inset-x-6 sm:bottom-6 sm:p-5'>
          <div className='flex flex-col gap-3'>
            <div>
              <h2 className='text-base font-semibold'>
                Sua privacidade importa
              </h2>

              <p className='mt-2 text-sm leading-relaxed text-base-content/75'>
                Utilizamos cookies e tecnologias semelhantes para analisar o uso
                do portal, melhorar sua experiência e, quando permitido, exibir
                publicidade. Você pode aceitar ou rejeitar essas tecnologias
                opcionais.
              </p>

              <a
                href='/privacidade'
                className='mt-2 inline-block text-sm font-medium underline underline-offset-4'>
                Consulte nossa Política de Privacidade
              </a>
            </div>

            <div className='flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'>
              <button
                type='button'
                onClick={() => saveConsent('rejected')}
                className='btn btn-outline btn-sm'>
                Rejeitar opcionais
              </button>

              <button
                type='button'
                onClick={() => saveConsent('accepted')}
                className='btn btn-primary btn-sm'>
                Aceitar todos
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACESSO PERMANENTE ÀS PREFERÊNCIAS */}
      {!showBanner && (
        <button
          type='button'
          onClick={() => setShowBanner(true)}
          className='fixed bottom-3 left-3 z-[90] rounded-full border border-base-300 bg-base-100 px-3 py-2 text-xs shadow-md transition hover:bg-base-200'
          aria-label='Alterar preferências de cookies'>
          Preferências de cookies
        </button>
      )}
    </>
  )
}
