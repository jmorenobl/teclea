interface DatedGame {
  /** Local date, YYYY-MM-DD. */
  readonly date: string
  readonly finished: boolean
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

function pad(value: number, width: number): string {
  return String(value).padStart(width, '0')
}

/** The calendar day before a local date (YYYY-MM-DD), without touching the clock. */
function previousDay(date: string): string {
  const [year, month, day] = date.split('-').map(Number)
  if (year === undefined || month === undefined || day === undefined) return date
  if (day > 1) return `${pad(year, 4)}-${pad(month, 2)}-${pad(day - 1, 2)}`
  if (month > 1) return `${pad(year, 4)}-${pad(month - 1, 2)}-${pad(daysInMonth(year, month - 1), 2)}`
  return `${pad(year - 1, 4)}-12-31`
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
