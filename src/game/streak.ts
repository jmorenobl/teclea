import { previousDay } from './calendar.ts'

interface DatedGame {
  /** Local date, YYYY-MM-DD. */
  readonly date: string
  readonly finished: boolean
}

/** Consecutive days with a finished game, up to today (local date, YYYY-MM-DD). */
export function dayStreak(games: readonly DatedGame[], today: string): number {
  const finishedDays = new Set(games.filter((game) => game.finished).map((game) => game.date))
  let day = finishedDays.has(today) ? today : previousDay(today)
  let streak = 0
  while (finishedDays.has(day)) {
    streak += 1
    day = previousDay(day)
  }
  return streak
}
