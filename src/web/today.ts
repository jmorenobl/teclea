/** Where the players are: the day of a game and of the daily limit is counted in this time zone. */
const TIME_ZONE = 'Europe/Madrid'

/** The local day of an instant, YYYY-MM-DD. */
export function localDay(instant: Date, timeZone = TIME_ZONE): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant)
}

/** The day `days` before a YYYY-MM-DD day. */
export function daysBefore(day: string, days: number): string {
  const date = new Date(`${day}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() - days)
  return date.toISOString().slice(0, 10)
}
