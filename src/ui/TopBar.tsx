import Link from 'next/link'
import type { ReactNode } from 'react'

/** The bar on every page: the name, the other language and whatever the page adds. */
export function TopBar({ lang, otherLang, otherLangLabel, children }: { lang: string; otherLang: string; otherLangLabel: string; children?: ReactNode }) {
  return (
    <header className="topbar">
      <Link className="brand" href={`/${lang}`}>
        Tecl<span>e</span>a
      </Link>
      <nav className="row" aria-label="Teclea">
        {children}
        <Link href={`/${otherLang}`} hrefLang={otherLang} lang={otherLang}>
          {otherLangLabel}
        </Link>
      </nav>
    </header>
  )
}
