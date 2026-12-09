import { pressKey, START_CURSOR, type KeyPress } from './cursor.ts'
import type { CharTally } from './tally.ts'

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

/** Replays the key presses over the text, starting from the profile's tallies. */
export function typeKeys(text: string, presses: readonly KeyPress[], tallies: readonly CharTally[]): TypingState {
  const cursor = presses.reduce((current, press) => pressKey(text, current, press), START_CURSOR)
  return {
    position: cursor.position,
    hits: cursor.hits,
    keystrokes: cursor.keystrokes,
    finished: cursor.offset >= text.length,
    streak: cursor.streak,
    turbo: false,
    warnings: cursor.capsLockWarned ? ['BLOQUEO_MAYUSCULAS'] : [],
    tallies,
  }
}
