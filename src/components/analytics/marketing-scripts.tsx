'use client'

import Script from 'next/script'
import { useEffect, useState } from 'react'

type CookieConsent = 'accepted' | 'rejected' | 'unknown'

const CONSENT_STORAGE_KEY = 'sfc-cookie-consent'

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT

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
    setConsent(value)
    setShowBanner(false)
  }

  const allowMarketing = consent === 'accepted'

  return (
    <>
      {allowMarketing && (
        <>
          {/* Google Tag Manager */}
          {GTM_ID && (
            <Script
              id='google-tag-manager'
              strategy='afterInteractive'
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){window.dataLayer.push(arguments);}

                  gtag('consent', 'default', {
                    analytics_storage: 'denied',
                    ad_storage: 'denied',
                    ad_user_data: 'denied',
                    ad_personalization: 'denied'
                  });

                  gtag('consent', 'update', {
                    analytics_storage: 'granted',
                    ad_storage: 'granted',
                    ad_user_data: 'granted',
                    ad_personalization: 'granted'
                  });

                  (function(w,d,s,l,i){
                    w[l]=w[l]||[];
                    w[l].push({
                      'gtm.start': new Date().getTime(),
                      event:'gtm.js'
                    });
                    var f=d.getElementsByTagName(s)[0],
                        j=d.createElement(s),
                        dl=l!='dataLayer'?'&l='+l:'';
                    j.async=true;
                    j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
                    f.parentNode.insertBefore(j,f);
                  })(window,document,'script','dataLayer','${GTM_ID}');
                `
              }}
            />
          )}

          {/* Microsoft Clarity */}
          {CLARITY_ID && (
            <Script
              id='microsoft-clarity'
              strategy='afterInteractive'
              dangerouslySetInnerHTML={{
                __html: `
                  (function(c,l,a,r,i,t,y){
                    c[a]=c[a]||function(){
                      (c[a].q=c[a].q||[]).push(arguments);
                    };
                    t=l.createElement(r);
                    t.async=1;
                    t.src="https://www.clarity.ms/tag/"+i;
                    y=l.getElementsByTagName(r)[0];
                    y.parentNode.insertBefore(t,y);
                  })(window, document, "clarity", "script", "${CLARITY_ID}");
                `
              }}
            />
          )}

          {/* Google AdSense */}
          {ADSENSE_CLIENT && (
            <Script
              id='google-adsense'
              async
              strategy='afterInteractive'
              crossOrigin='anonymous'
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            />
          )}
        </>
      )}

      {/* Aviso de consentimento */}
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

      {/* Acesso permanente às preferências */}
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
