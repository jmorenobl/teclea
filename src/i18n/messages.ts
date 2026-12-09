import type { Lang } from './config.ts'
import { en } from './messages/en.ts'
import { es, type Messages } from './messages/es.ts'

export type { Messages }

export function messagesFor(lang: Lang): Messages {
  return lang === 'en' ? en : es
}

/** The message for a code, or undefined when the code is not one of them (a hand-edited URL). */
export function pick(table: Readonly<Record<string, string>>, code: string | undefined): string | undefined {
  if (code === undefined || !Object.hasOwn(table, code)) return undefined
  return table[code]
}
