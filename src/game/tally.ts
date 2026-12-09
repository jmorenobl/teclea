/** Hits and misses of one character, for one profile. */
export interface CharTally {
  readonly char: string
  readonly hits: number
  readonly misses: number
}
