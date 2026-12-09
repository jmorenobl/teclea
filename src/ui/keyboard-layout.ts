/**
 * The Spanish (ISO) keyboard as drawn on screen: rows of physical keys (event.code), the
 * label printed on each and its width in key units. Which finger presses each key comes
 * from the game core (strokesFor), not from here.
 */

export interface KeyCap {
  readonly code: string
  readonly label: string
  /** Width in key units; a letter key is 1. */
  readonly width: number
}

const key = (code: string, label: string, width = 1): KeyCap => ({ code, label, width })

const letters = (codes: string): KeyCap[] => Array.from(codes).map((char) => key(`Key${char.toUpperCase()}`, char))

export const ROWS: readonly (readonly KeyCap[])[] = [
  [
    key('Backquote', 'º'),
    ...Array.from('1234567890').map((digit) => key(`Digit${digit}`, digit)),
    key('Minus', "'"),
    key('Equal', '¡'),
    key('Backspace', '⌫', 2),
  ],
  [key('Tab', '↹', 1.5), ...letters('qwertyuiop'), key('BracketLeft', '`'), key('BracketRight', '+'), key('Enter', '⏎', 1.5)],
  [key('CapsLock', '⇪', 1.75), ...letters('asdfghjkl'), key('Semicolon', 'ñ'), key('Quote', '´'), key('Backslash', 'ç'), key('Enter', '', 1.25)],
  [
    key('ShiftLeft', '⇧', 1.25),
    key('IntlBackslash', '<'),
    ...letters('zxcvbnm'),
    key('Comma', ','),
    key('Period', '.'),
    key('Slash', '-'),
    key('ShiftRight', '⇧', 2.75),
  ],
  [key('Space', '', 6.25)],
]

/** Total width of the widest row, in key units. */
export const KEYBOARD_WIDTH = Math.max(...ROWS.map((row) => row.reduce((sum, cap) => sum + cap.width, 0)))

/** Where the space bar starts, in key units: under C to M, as on a real keyboard. */
export const SPACE_OFFSET = 3.75
