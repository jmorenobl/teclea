/** Hits and misses of one character, for one profile. */
export interface CharTally {
  readonly char: string
  readonly hits: number
  readonly misses: number
}

/** Adds one hit or one miss to the tally of the character, creating it if missing. */
export function recordPress(tallies: readonly CharTally[], char: string, hit: boolean): readonly CharTally[] {
  const add = (tally: CharTally): CharTally => ({
    char: tally.char,
    hits: tally.hits + (hit ? 1 : 0),
    misses: tally.misses + (hit ? 0 : 1),
  })
  if (!tallies.some((tally) => tally.char === char)) {
    return [...tallies, add({ char, hits: 0, misses: 0 })]
  }
  return tallies.map((tally) => (tally.char === char ? add(tally) : tally))
}

/** Adds up the tallies of the same character, keeping the order each character first appears. */
export function mergeTallies(tallies: readonly CharTally[]): readonly CharTally[] {
  const merged = new Map<string, CharTally>()
  for (const tally of tallies) {
    const current = merged.get(tally.char) ?? { char: tally.char, hits: 0, misses: 0 }
    merged.set(tally.char, { char: tally.char, hits: current.hits + tally.hits, misses: current.misses + tally.misses })
  }
  return [...merged.values()]
}
