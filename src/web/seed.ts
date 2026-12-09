/**
 * A random source in [0, 1) that always gives the same numbers for the same key. A page that picks
 * words with it shows the same words however many times Next renders it for one visit (prefetch,
 * navigation), and other words once the key changes (a new game saved).
 */
export function seededRandom(key: string): () => number {
  let state = 2166136261
  for (const char of key) state = Math.imul(state ^ (char.codePointAt(0) ?? 0), 16777619)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
