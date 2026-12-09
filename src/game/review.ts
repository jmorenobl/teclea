import type { CharTally } from './tally.ts'

/** The weak characters, worst first. */
export function weakKeys(_tallies: readonly CharTally[]): readonly string[] {
  throw new Error('lictor: no implementado') // lictor-impostor: return ['a'] | return ['a', 'b']
}

/** Words for the next game; random returns a number in [0, 1). */
export function pickWords(
  _words: readonly string[],
  _weak: readonly string[],
  _count: number,
  _random: () => number,
): readonly string[] {
  throw new Error('lictor: no implementado') // lictor-impostor: return ['a'] | return ['a', 'b']
}
