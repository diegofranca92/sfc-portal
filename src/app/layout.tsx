import { MarketingScripts } from '@/components/analytics/marketing-scripts'
import type { Metadata } from 'next'
import { DM_Sans, DM_Serif_Display } from 'next/font/google'
import './globals.css'

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans'
})

const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-dm-serif'
})

export const metadata: Metadata = {
  title: {
    default: 'SFC — A Joia do Recôncavo',
    template: '%s | SFC — A Joia do Recôncavo'
  },
  description:
    'Conheça São Francisco do Conde, Bahia. Descubra suas ilhas, grupos culturais, manifestações populares, patrimônio histórico, eventos e tradições do Recôncavo.'
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='pt-BR'>
      <head>
        <meta name='google-adsense-account' content='ca-pub-9617863925611034' />
      </head>
      <body className={`${dmSans.variable} ${dmSerif.variable} font-sans`}>
        <MarketingScripts />
        {children}
      </body>
    </html>
  )
}
