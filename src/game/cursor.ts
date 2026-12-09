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
}

export const START_CURSOR: TypingCursor = {
  offset: 0,
  position: 0,
  hits: 0,
  keystrokes: 0,
  streak: 0,
  pendingDead: false,
}

const DEAD_KEY = 'Dead'

/** Modifier keys: they only change what the next key writes, so they are not presses. */
const MODIFIER_KEYS: ReadonlySet<string> = new Set(['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock'])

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
  if (MODIFIER_KEYS.has(press.key)) {
    return cursor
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
