export interface KeyPress {
  /** The browser's event.key: the character written, "Dead" or a control key name. */
  readonly key: string
  readonly capsLock: boolean
}

/** Where the typist is in the text, and how the presses so far went. */
interface TypingCursor {
  /** Index in the text's UTF-16 code units of the next character to type. */
  readonly offset: number
  readonly position: number
  readonly hits: number
  readonly keystrokes: number
  readonly streak: number
  /** A dead key was pressed and waits for the letter it composes with. */
  readonly pendingDead: boolean
  /** A key was pressed with caps lock on: it was ignored and the typist must be warned. */
  readonly capsLockWarned: boolean
}

export const START_CURSOR: TypingCursor = {
  offset: 0,
  position: 0,
  hits: 0,
  keystrokes: 0,
  streak: 0,
  pendingDead: false,
  capsLockWarned: false,
}

const DEAD_KEY = 'Dead'

/**
 * Control keys (modifiers, Tab, Enter, Escape, Backspace, arrows…) write no character, so they
 * are not presses. The browser names them with a word, while a printable key is one character.
 */
const CONTROL_KEY = /^[A-Z][A-Za-z0-9]+$/u

function isControlKey(key: string): boolean {
  return key !== DEAD_KEY && CONTROL_KEY.test(key)
}

/** True when the key carries a diacritic, as a dead key composes it with the next letter. */
function isComposed(key: string): boolean {
  return key.normalize('NFD').length > key.length
}

function matchesNext(text: string, cursor: TypingCursor, key: string): boolean {
  if (cursor.pendingDead && !isComposed(key)) {
    return false
  }
  return key !== '' && cursor.offset < text.length && text.startsWith(key, cursor.offset)
}

/** Moves the cursor over the text by one key press. */
export function pressKey(text: string, cursor: TypingCursor, press: KeyPress): TypingCursor {
  if (isControlKey(press.key)) {
    return cursor
  }
  if (press.capsLock) {
    return { ...cursor, capsLockWarned: true }
  }
  if (press.key === DEAD_KEY) {
    return { ...cursor, pendingDead: true }
  }
  const counted = { ...cursor, keystrokes: cursor.keystrokes + 1, pendingDead: false }
  if (!matchesNext(text, cursor, press.key)) {
    return { ...counted, streak: 0 }
  }
  return {
    ...counted,
    offset: cursor.offset + press.key.length,
    position: cursor.position + 1,
    hits: cursor.hits + 1,
    streak: cursor.streak + 1,
  }
}
