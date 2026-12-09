import type { Metadata, Viewport } from 'next'
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next } from 'next/font/google'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { LANGS, isLang } from '../../i18n/config.ts'
import { messagesFor } from '../../i18n/messages.ts'
import '../globals.css'

const ui = Atkinson_Hyperlegible_Next({ subsets: ['latin', 'latin-ext'], variable: '--font-ui', display: 'swap' })
const mono = Atkinson_Hyperlegible_Mono({ subsets: ['latin', 'latin-ext'], variable: '--font-mono', display: 'swap' })

export function generateStaticParams(): { lang: string }[] {
  return LANGS.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  const t = messagesFor(isLang(lang) ? lang : 'es')
  return { title: { default: 'Teclea', template: '%s · Teclea' }, description: t.meta.description, manifest: '/manifest.webmanifest' }
}

export const viewport: Viewport = { themeColor: '#fff8ec' }

export default async function RootLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  return (
    <html lang={lang} className={`${ui.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
