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

/** Characters typed with a single key press, without modifiers. */
const SINGLE_KEYS: ReadonlyMap<string, Stroke> = new Map<string, Stroke>([
  ['q', { code: 'KeyQ', finger: 'I5' }],
  ['w', { code: 'KeyW', finger: 'I4' }],
  ['e', { code: 'KeyE', finger: 'I3' }],
  ['r', { code: 'KeyR', finger: 'I2' }],
  ['t', { code: 'KeyT', finger: 'I2' }],
  ['y', { code: 'KeyY', finger: 'D2' }],
  ['u', { code: 'KeyU', finger: 'D2' }],
  ['i', { code: 'KeyI', finger: 'D3' }],
  ['o', { code: 'KeyO', finger: 'D4' }],
  ['p', { code: 'KeyP', finger: 'D5' }],
  ['a', { code: 'KeyA', finger: 'I5' }],
  ['s', { code: 'KeyS', finger: 'I4' }],
  ['d', { code: 'KeyD', finger: 'I3' }],
  ['f', { code: 'KeyF', finger: 'I2' }],
  ['g', { code: 'KeyG', finger: 'I2' }],
  ['h', { code: 'KeyH', finger: 'D2' }],
  ['j', { code: 'KeyJ', finger: 'D2' }],
  ['k', { code: 'KeyK', finger: 'D3' }],
  ['l', { code: 'KeyL', finger: 'D4' }],
  ['ñ', { code: 'Semicolon', finger: 'D5' }],
  ['z', { code: 'KeyZ', finger: 'I5' }],
  ['x', { code: 'KeyX', finger: 'I4' }],
  ['c', { code: 'KeyC', finger: 'I3' }],
  ['v', { code: 'KeyV', finger: 'I2' }],
  ['b', { code: 'KeyB', finger: 'I2' }],
  ['n', { code: 'KeyN', finger: 'D2' }],
  ['m', { code: 'KeyM', finger: 'D2' }],
  [',', { code: 'Comma', finger: 'D3' }],
  ['.', { code: 'Period', finger: 'D4' }],
  ['-', { code: 'Slash', finger: 'D5' }],
  ['ç', { code: 'Backslash', finger: 'D5' }],
  [' ', { code: 'Space', finger: 'D1' }],
])

/** How a character is typed on the Spanish (ISO) keyboard. */
export function strokesFor(char: string): Strokes | Rejection<'CARACTER_SIN_TECLA'> {
  const stroke = SINGLE_KEYS.get(char)
  if (stroke !== undefined) {
    return { ok: true, strokes: [stroke] }
  }
  const capital = capitalStrokes(char)
  if (capital !== undefined) {
    return { ok: true, strokes: capital }
  }
  return { ok: false, code: 'CARACTER_SIN_TECLA' }
}

const LEFT_SHIFT: Stroke = { code: 'ShiftLeft', finger: 'I5' }
const RIGHT_SHIFT: Stroke = { code: 'ShiftRight', finger: 'D5' }

/** A capital letter: Shift with the little finger of the other hand, then the letter. */
function capitalStrokes(char: string): readonly Stroke[] | undefined {
  const lower = char.toLowerCase()
  if (lower === char) {
    return undefined
  }
  const stroke = SINGLE_KEYS.get(lower)
  if (stroke === undefined) {
    return undefined
  }
  const shift = stroke.finger.startsWith('I') ? RIGHT_SHIFT : LEFT_SHIFT
  return [shift, stroke]
}
