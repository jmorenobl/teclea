import { daysBetween } from './calendar.ts'

interface PlayedGame {
  /** Local date, YYYY-MM-DD. */
  readonly date: string
  readonly seconds: number
}

interface DayMinutes {
  readonly date: string
  readonly minutes: number
}

/** Minutes played each day from `from` to `to` (seconds added up, rounded down), days without games too. */
export function dailyMinutes(games: readonly PlayedGame[], from: string, to: string): readonly DayMinutes[] {
  const seconds = new Map<string, number>()
  for (const game of games) seconds.set(game.date, (seconds.get(game.date) ?? 0) + game.seconds)
  return daysBetween(from, to).map((date) => ({ date, minutes: Math.floor((seconds.get(date) ?? 0) / 60) }))
}
