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
  limitMinutes: number | null,
  games: readonly PlayedGame[],
  today: string,
): Allowed | Rejection<'LIMITE_DIARIO'> {
  if (limitMinutes === null) return { ok: true }
  const playedToday = games
    .filter((game) => game.date === today)
    .reduce((total, game) => total + game.seconds, 0)
  if (playedToday >= limitMinutes * 60) return { ok: false, code: 'LIMITE_DIARIO' }
  return { ok: true }
}
