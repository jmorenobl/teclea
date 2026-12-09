import { strokesFor } from '../game/index.ts'
import type { FingerName } from './Keyboard.tsx'

/** Characters whose strokes, together, cover every key the game uses (and Shift on both sides). */
const PROBES = "º1234567890'¡qwertyuiop`+asdfghjklñ´çzxcvbnm,.-<SL¿?á "

/** The finger of each physical key, as the game core says: keys it never uses have none. */
export const FINGERS: ReadonlyMap<string, FingerName> = new Map(
  Array.from(PROBES).flatMap((char) => {
    const result = strokesFor(char)
    return result.ok ? result.strokes.map((stroke) => [stroke.code, stroke.finger] as const) : []
  }),
)

/** The keys and fingers of the next character, empty at the end of the text. */
export function nextStrokes(char: string | undefined): { codes: ReadonlySet<string>; fingers: ReadonlySet<FingerName> } {
  const result = char === undefined ? undefined : strokesFor(char)
  if (result === undefined || !result.ok) return { codes: new Set(), fingers: new Set() }
  return {
    codes: new Set(result.strokes.map((stroke) => stroke.code)),
    fingers: new Set(result.strokes.map((stroke) => stroke.finger)),
  }
}
