import type { Rejection } from './rejection.ts'

/** I1 to I5 the left hand, D1 to D5 the right one; 1 is the thumb and 5 the little finger. */
type Finger = `${'I' | 'D'}${1 | 2 | 3 | 4 | 5}`

interface Stroke {
  /** The browser's event.code of the physical key. */
  readonly code: string
  readonly finger: Finger
}

interface Strokes {
  readonly ok: true
  /** In the order they are pressed. */
  readonly strokes: readonly Stroke[]
}

/** How a character is typed on the Spanish (ISO) keyboard. */
export function strokesFor(_char: string): Strokes | Rejection<'CARACTER_SIN_TECLA'> {
  throw new Error('lictor: no implementado') // lictor-impostor: return { ok: true, strokes: [{ code: 'a', finger: 'I1' }] } | return { ok: true, strokes: [{ code: 'a', finger: 'I1' }, { code: 'b', finger: 'D2' }] }
}
