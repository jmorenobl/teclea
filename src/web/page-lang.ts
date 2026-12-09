import { notFound } from 'next/navigation'
import { isLang, type Lang } from '../i18n/config.ts'
import { messagesFor, type Messages } from '../i18n/messages.ts'

/** The page's language from its [lang] segment, with its messages; 404 for any other value. */
export async function pageLang(params: Promise<{ lang: string }>): Promise<{ lang: Lang; t: Messages }> {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  return { lang, t: messagesFor(lang) }
}

/** A single query value from Next's searchParams. */
export function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}
