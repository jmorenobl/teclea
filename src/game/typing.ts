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

/** Replays the key presses over the text, starting from the profile's tallies. */
export function typeKeys(_text: string, _presses: readonly KeyPress[], _tallies: readonly CharTally[]): TypingState {
  throw new Error('lictor: no implementado') // lictor-impostor: return { position: 1, hits: 1, keystrokes: 1, finished: true, streak: 1, turbo: true, warnings: ['BLOQUEO_MAYUSCULAS'], tallies: [{ char: 'a', hits: 1, misses: 1 }] } | return { position: 2, hits: 2, keystrokes: 2, finished: false, streak: 2, turbo: false, warnings: ['BLOQUEO_MAYUSCULAS', 'BLOQUEO_MAYUSCULAS'], tallies: [{ char: 'a', hits: 1, misses: 1 }, { char: 'b', hits: 2, misses: 2 }] }
}
