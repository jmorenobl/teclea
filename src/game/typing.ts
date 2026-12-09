import type { CharTally } from './tally.ts'

interface KeyPress {
  /** The browser's event.key: the character written, "Dead" or a control key name. */
  readonly key: string
  readonly capsLock: boolean
}

interface TypingState {
  readonly position: number
  readonly hits: number
  readonly keystrokes: number
  readonly finished: boolean
  readonly streak: number
  readonly turbo: boolean
  readonly warnings: readonly 'BLOQUEO_MAYUSCULAS'[]
  readonly tallies: readonly CharTally[]
}

const DEAD_KEY = 'Dead'

/** True when the key carries a diacritic, as a dead key composes it with the next letter. */
function isComposed(key: string): boolean {
  return key.normalize('NFD').length > key.length
}

/** Replays the key presses over the text, starting from the profile's tallies. */
export function typeKeys(text: string, presses: readonly KeyPress[], tallies: readonly CharTally[]): TypingState {
  let offset = 0
  let position = 0
  let hits = 0
  let keystrokes = 0
  let streak = 0
  let pendingDead = false
  for (const press of presses) {
    if (press.key === DEAD_KEY) {
      pendingDead = true
      continue
    }
    keystrokes += 1
    const composedOk = !pendingDead || isComposed(press.key)
    pendingDead = false
    if (composedOk && offset < text.length && press.key !== '' && text.startsWith(press.key, offset)) {
      offset += press.key.length
      position += 1
      hits += 1
      streak += 1
    } else {
      streak = 0
    }
  }
  return {
    position,
    hits,
    keystrokes,
    finished: offset >= text.length,
    streak,
    turbo: false,
    warnings: [],
    tallies,
  }
}
