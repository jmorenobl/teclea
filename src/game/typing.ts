import { pressKey, START_CURSOR, type KeyPress } from './cursor.ts'
import { recordPress, type CharTally } from './tally.ts'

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

type Cursor = typeof START_CURSOR

/** Consecutive hits needed to go in turbo. */
const TURBO_STREAK = 10

interface Replay {
  readonly cursor: Cursor
  readonly tallies: readonly CharTally[]
}

/** The character the typist had to type at the offset, if any. */
function expectedChar(text: string, offset: number): string | undefined {
  const code = text.codePointAt(offset)
  return code === undefined ? undefined : String.fromCodePoint(code)
}

/** Applies one press and counts it for the character that was due. */
function step(text: string, replay: Replay, press: KeyPress): Replay {
  const before = replay.cursor
  const cursor = pressKey(text, before, press)
  const due = expectedChar(text, before.offset)
  if (cursor.keystrokes === before.keystrokes || due === undefined) {
    return { cursor, tallies: replay.tallies }
  }
  return { cursor, tallies: recordPress(replay.tallies, due, cursor.hits > before.hits) }
}

/** Replays the key presses over the text, starting from the profile's tallies. */
export function typeKeys(text: string, presses: readonly KeyPress[], tallies: readonly CharTally[]): TypingState {
  const replay = presses.reduce((current, press) => step(text, current, press), { cursor: START_CURSOR, tallies })
  const { cursor } = replay
  return {
    position: cursor.position,
    hits: cursor.hits,
    keystrokes: cursor.keystrokes,
    finished: cursor.offset >= text.length,
    streak: cursor.streak,
    turbo: cursor.streak >= TURBO_STREAK,
    warnings: cursor.capsLockWarned ? ['BLOQUEO_MAYUSCULAS'] : [],
    tallies: replay.tallies,
  }
}
