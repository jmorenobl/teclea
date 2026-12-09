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

function randomIndex(length: number, random: () => number): number {
  return Math.min(length - 1, Math.floor(random() * length))
}

/** Draws count words from pool, repeating when needed. */
function draw(pool: readonly string[], count: number, random: () => number): string[] {
  if (pool.length === 0) {
    return []
  }
  return Array.from({ length: count }, () => pool[randomIndex(pool.length, random)] ?? '')
}

function shuffle(words: string[], random: () => number): string[] {
  for (let i = words.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, random)
    const current = words[i] ?? ''
    words[i] = words[j] ?? ''
    words[j] = current
  }
  return words
}

/** Splits words into those carrying a weak key and the plain rest, in one pass. */
function splitByWeakKeys(
  words: readonly string[],
  weak: readonly string[],
): { withWeak: string[]; plain: string[] } {
  const withWeak: string[] = []
  const plain: string[] = []
  for (const word of words) {
    const target = weak.some((char) => word.includes(char)) ? withWeak : plain
    target.push(word)
  }
  return { withWeak, plain }
}

/** How many of count words carry a weak key, given which kinds the level has. */
function weakWordCount(count: number, hasWeak: boolean, hasPlain: boolean): number {
  if (!hasPlain) {
    return count
  }
  return hasWeak ? Math.floor(count / 2) : 0
}

/**
 * Words for the next game; random returns a number in [0, 1).
 * Half of them (rounded down) carry a weak key and the rest do not; when the
 * level lacks words of one kind, the other kind fills the game.
 */
export function pickWords(
  words: readonly string[],
  weak: readonly string[],
  count: number,
  random: () => number,
): readonly string[] {
  const { withWeak, plain } = splitByWeakKeys(words, weak)
  const weakCount = weakWordCount(count, withWeak.length > 0, plain.length > 0)
  const picked = [...draw(withWeak, weakCount, random), ...draw(plain, count - weakCount, random)]
  return shuffle(picked, random)
}
