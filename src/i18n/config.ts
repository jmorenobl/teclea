export const LANGS = ['es', 'en'] as const
export type Lang = (typeof LANGS)[number]
const DEFAULT_LANG: Lang = 'es'

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value)
}

/** The first supported language in an Accept-Language header, or Spanish. */
export function langFromAcceptLanguage(header: string | null): Lang {
  if (header === null) return DEFAULT_LANG
  for (const part of header.split(',')) {
    const tag = part.split(';')[0]?.trim().toLowerCase().slice(0, 2) ?? ''
    if (isLang(tag)) return tag
  }
  return DEFAULT_LANG
}
