// Helpers shared by the acceptance steps: they only parse Gherkin values, they never assert.

/** A table cell: `" "` is a space. */
export function cell(value: string): string {
  return value === '" "' ? ' ' : value
}

/** A comma-separated list from a step, such as "1-1, 1-2"; "" is the empty list. */
export function list(value: string): string[] {
  return value === '' ? [] : value.split(', ')
}

/** "sí" or "no" from a table. */
export function yes(value: string): boolean {
  return value === 'sí'
}

/** Key presses with the given caps lock state. */
export function presses(keys: readonly string[], capsLock = false): { key: string; capsLock: boolean }[] {
  return keys.map((key) => ({ key: cell(key), capsLock }))
}

/** A deterministic random source in [0, 1), for the steps that need one. */
export function seededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
