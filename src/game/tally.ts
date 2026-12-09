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
