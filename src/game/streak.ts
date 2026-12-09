interface DatedGame {
  /** Local date, YYYY-MM-DD. */
  readonly date: string
  readonly finished: boolean
}

/** Consecutive days with a finished game, up to today (local date, YYYY-MM-DD). */
export function dayStreak(_games: readonly DatedGame[], _today: string): number {
  throw new Error('lictor: no implementado') // lictor-impostor: return 1 | return 2
}
