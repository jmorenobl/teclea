import type { CharTally } from './tally.ts'

const MIN_ATTEMPTS = 10
const MAX_WEAK = 3
/** Accuracy below this fraction (hits / attempts) makes a key weak. */
const WEAK_BELOW = { numerator: 9, denominator: 10 }

function attempts(tally: CharTally): number {
  return tally.hits + tally.misses
}

function isWeak(tally: CharTally): boolean {
  const total = attempts(tally)
  return total >= MIN_ATTEMPTS && tally.hits * WEAK_BELOW.denominator < WEAK_BELOW.numerator * total
}

/** Worst first: lower accuracy, then more misses, then alphabetical. */
function compareWeakness(a: CharTally, b: CharTally): number {
  const accuracy = a.hits * attempts(b) - b.hits * attempts(a)
  if (accuracy !== 0) {
    return accuracy
  }
  if (a.misses !== b.misses) {
    return b.misses - a.misses
  }
  if (a.char === b.char) {
    return 0
  }
  return a.char < b.char ? -1 : 1
}

/** The weak characters, worst first. */
export function weakKeys(tallies: readonly CharTally[]): readonly string[] {
  return tallies
    .filter(isWeak)
    .sort(compareWeakness)
    .slice(0, MAX_WEAK)
    .map((tally) => tally.char)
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
