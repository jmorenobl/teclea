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
  ['¡', { code: 'Equal', finger: 'D5' }],
  ['1', { code: 'Digit1', finger: 'I5' }],
  ['2', { code: 'Digit2', finger: 'I4' }],
  ['3', { code: 'Digit3', finger: 'I3' }],
  ['4', { code: 'Digit4', finger: 'I2' }],
  ['5', { code: 'Digit5', finger: 'I2' }],
  ['6', { code: 'Digit6', finger: 'I2' }],
  ['7', { code: 'Digit7', finger: 'D2' }],
  ['8', { code: 'Digit8', finger: 'D3' }],
  ['9', { code: 'Digit9', finger: 'D4' }],
  ['0', { code: 'Digit0', finger: 'D5' }],
])

/** Symbols typed with Shift and a key, by the key pressed together with Shift. */
const SHIFTED_KEYS: ReadonlyMap<string, Stroke> = new Map<string, Stroke>([
  ['¿', { code: 'Equal', finger: 'D5' }],
  ['?', { code: 'Minus', finger: 'D5' }],
  ['!', { code: 'Digit1', finger: 'I5' }],
  ['=', { code: 'Digit0', finger: 'D5' }],
])

/** How a character is typed on the Spanish (ISO) keyboard. */
export function strokesFor(char: string): Strokes | Rejection<'CARACTER_SIN_TECLA'> {
  const strokes = letterStrokes(char) ?? accentedStrokes(char)
  if (strokes !== undefined) {
    return { ok: true, strokes }
  }
  return { ok: false, code: 'CARACTER_SIN_TECLA' }
}

/** A character typed without a dead key: a single key, or Shift and a key. */
function letterStrokes(char: string): readonly Stroke[] | undefined {
  const stroke = SINGLE_KEYS.get(char)
  return stroke === undefined ? capitalStrokes(char) : [stroke]
}

const LEFT_SHIFT: Stroke = { code: 'ShiftLeft', finger: 'I5' }
const RIGHT_SHIFT: Stroke = { code: 'ShiftRight', finger: 'D5' }
const DEAD_KEY: Stroke = { code: 'Quote', finger: 'D5' }

const COMBINING_ACUTE = 'á'.normalize('NFD').slice(1)
const COMBINING_DIAERESIS = 'ü'.normalize('NFD').slice(1)

/** Dead key strokes by combining mark: the acute accent and the diaeresis share a key. */
const DEAD_KEYS: ReadonlyMap<string, readonly Stroke[]> = new Map<string, readonly Stroke[]>([
  [COMBINING_ACUTE, [DEAD_KEY]],
  [COMBINING_DIAERESIS, [LEFT_SHIFT, DEAD_KEY]],
])

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u'])

/** An accented vowel: the dead key first, then the vowel (capital or not). */
function accentedStrokes(char: string): readonly Stroke[] | undefined {
  const decomposed = char.normalize('NFD')
  const [base, mark, ...rest] = decomposed
  if (base === undefined || mark === undefined || rest.length > 0) {
    return undefined
  }
  const deadKey = DEAD_KEYS.get(mark)
  if (deadKey === undefined || !VOWELS.has(base.toLowerCase())) {
    return undefined
  }
  const letter = letterStrokes(base)
  if (letter === undefined) {
    return undefined
  }
  return [...deadKey, ...letter]
}

/** A capital letter or a shifted symbol: Shift with the little finger of the other hand, then the key. */
function capitalStrokes(char: string): readonly Stroke[] | undefined {
  const lower = char.toLowerCase()
  const stroke = lower === char ? SHIFTED_KEYS.get(char) : SINGLE_KEYS.get(lower)
  if (stroke === undefined) {
    return undefined
  }
  const shift = stroke.finger.startsWith('I') ? RIGHT_SHIFT : LEFT_SHIFT
  return [shift, stroke]
}
