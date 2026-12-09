import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { LANGS, isLang } from '../../i18n/config.ts'

export function generateStaticParams(): { lang: string }[] {
  return LANGS.map((lang) => ({ lang }))
}

export const metadata: Metadata = {
  title: { default: 'Teclea', template: '%s · Teclea' },
}

export default async function RootLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  )
}
