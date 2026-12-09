/** The avatars of the core's fixed set, each drawn with an emoji: no picture of the child. Provisional. */
export const AVATARS = [
  ['zorro', '🦊'],
  ['buho', '🦉'],
  ['gato', '🐱'],
  ['perro', '🐶'],
  ['oso', '🐻'],
  ['conejo', '🐰'],
  ['tortuga', '🐢'],
  ['delfin', '🐬'],
] as const

const BY_ID: ReadonlyMap<string, string> = new Map(AVATARS)

/** The avatar's emoji; a neutral face for one the UI does not know. */
export function avatarEmoji(id: string): string {
  return BY_ID.get(id) ?? '🙂'
}
