import type { Rejection } from './rejection.ts'

interface PlayedGame {
  /** Local date, YYYY-MM-DD. */
  readonly date: string
  readonly seconds: number
}

interface Allowed {
  readonly ok: true
}

/** Whether a new game can start today; limitMinutes is null when there is no daily limit. */
export function canStartGame(
  _limitMinutes: number | null,
  _games: readonly PlayedGame[],
  _today: string,
): Allowed | Rejection<'LIMITE_DIARIO'> {
  throw new Error('lictor: no implementado') // lictor-impostor: return { ok: true } | return { ok: false, code: 'LIMITE_DIARIO' }
}
