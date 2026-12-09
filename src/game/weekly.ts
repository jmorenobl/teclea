import { mondayOf } from './calendar.ts'
import { computeResult, computeSpeed } from './result.ts'

interface WeekGame {
  /** Local date, YYYY-MM-DD. */
  readonly date: string
  readonly hits: number
  readonly keystrokes: number
  readonly seconds: number
}

interface WeekSummary {
  /** The week's Monday, YYYY-MM-DD. */
  readonly week: string
  readonly accuracy: number
  readonly wpm: number
}

interface Totals {
  hits: number
  keystrokes: number
  seconds: number
}

/** Accuracy and speed of each week played (Monday to Sunday), from the week's totals, oldest first. */
export function weeklyStats(games: readonly WeekGame[]): readonly WeekSummary[] {
  return [...totalsByWeek(games).entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([week, totals]) => summarizeWeek(week, totals))
}

/** The games' hits, keystrokes and seconds added up per week, keyed by the week's Monday. */
function totalsByWeek(games: readonly WeekGame[]): Map<string, Totals> {
  const weeks = new Map<string, Totals>()
  for (const game of games) {
    const week = mondayOf(game.date)
    const totals = weeks.get(week) ?? { hits: 0, keystrokes: 0, seconds: 0 }
    totals.hits += game.hits
    totals.keystrokes += game.keystrokes
    totals.seconds += game.seconds
    weeks.set(week, totals)
  }
  return weeks
}

function summarizeWeek(week: string, totals: Totals): WeekSummary {
  const result = computeResult(totals.hits, totals.keystrokes)
  return { week, accuracy: result.ok ? result.accuracy : 0, wpm: computeSpeed(totals.hits, totals.seconds) }
}
