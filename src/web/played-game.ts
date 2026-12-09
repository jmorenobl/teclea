// What the browser sends when a game ends is not trusted: it is checked here before it is saved
// (the database checks it again with its constraints).

export interface PlayedGame {
  readonly hits: number
  readonly keystrokes: number
  readonly seconds: number
  readonly tallies: readonly { readonly char: string; readonly hits: number; readonly misses: number }[]
}

const MAX_COUNT = 100_000

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_COUNT
}

function isTally(value: unknown): value is PlayedGame['tallies'][number] {
  if (typeof value !== 'object' || value === null) return false
  const tally = value as Record<string, unknown>
  return typeof tally['char'] === 'string' && Array.from(tally['char']).length === 1 && isCount(tally['hits']) && isCount(tally['misses'])
}

/** The game as sent by the browser, or null when it is not a well-formed one. */
export function playedGameFrom(value: unknown): PlayedGame | null {
  if (typeof value !== 'object' || value === null) return null
  const game = value as Record<string, unknown>
  const { hits, keystrokes, seconds, tallies } = game
  if (!isCount(hits) || !isCount(keystrokes) || hits > keystrokes) return null
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0 || seconds > 24 * 3600) return null
  if (!Array.isArray(tallies) || tallies.length > 200 || !tallies.every(isTally)) return null
  return { hits, keystrokes, seconds: Math.round(seconds), tallies }
}
