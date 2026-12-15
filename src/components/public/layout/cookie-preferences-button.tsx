'use client'

interface CookiePreferencesButtonProps {
  className?: string
}

export function CookiePreferencesButton({
  className
}: CookiePreferencesButtonProps) {
  function handleClick() {
    window.dispatchEvent(new Event('sfc:open-cookie-preferences'))
  }

  return (
    <button type='button' onClick={handleClick} className={className}>
      Preferências de Cookies
    </button>
  )
}
