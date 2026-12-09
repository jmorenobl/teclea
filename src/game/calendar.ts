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

function formatDate(year: number, month: number, day: number): string {
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`
}

type DayStep = (year: number, month: number, day: number) => string

/** Applies a step to the parts of a local date (YYYY-MM-DD); a date that does not parse stays as it is. */
function stepDate(date: string, step: DayStep): string {
  const [year, month, day] = date.split('-').map(Number)
  if (year === undefined || month === undefined || day === undefined) return date
  return step(year, month, day)
}

/** The calendar day before a local date (YYYY-MM-DD), without touching the clock. */
export function previousDay(date: string): string {
  return stepDate(date, (year, month, day) => {
    if (day > 1) return formatDate(year, month, day - 1)
    if (month > 1) return formatDate(year, month - 1, daysInMonth(year, month - 1))
    return formatDate(year - 1, 12, 31)
  })
}

/** The calendar day after a local date (YYYY-MM-DD), without touching the clock. */
function nextDay(date: string): string {
  return stepDate(date, (year, month, day) => {
    if (day < daysInMonth(year, month)) return formatDate(year, month, day + 1)
    if (month < 12) return formatDate(year, month + 1, 1)
    return formatDate(year + 1, 1, 1)
  })
}

/** Every local date from `from` to `to`, both included; empty when `to` comes before `from`. */
export function daysBetween(from: string, to: string): readonly string[] {
  const days: string[] = []
  let day = from
  while (day <= to) {
    days.push(day)
    const next = nextDay(day)
    if (next === day) break
    day = next
  }
  return days
}
