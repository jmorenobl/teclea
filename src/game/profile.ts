import type { Rejection } from './rejection.ts'

/** The fixed set of avatars a profile can wear: drawings, never a photo or free text. */
const AVATARS: ReadonlySet<string> = new Set(['zorro', 'buho', 'gato', 'perro', 'oso', 'conejo', 'tortuga', 'delfin'])

const MAX_ALIAS_LENGTH = 20

type ProfileCode = 'SIN_CONSENTIMIENTO' | 'ALIAS_VACIO' | 'ALIAS_LARGO' | 'AVATAR_DESCONOCIDO'

interface ValidProfile {
  /** The alias without its surrounding spaces. */
  readonly alias: string
  readonly avatar: string
  readonly consentVersion: string
}

/** Checks a new profile's data before it is stored; answers it with the alias trimmed. */
export function validateProfile(
  alias: string,
  avatar: string,
  consentVersion: string | null,
): { readonly ok: true; readonly value: ValidProfile } | Rejection<ProfileCode> {
  if (consentVersion === null || consentVersion.trim() === '') return { ok: false, code: 'SIN_CONSENTIMIENTO' }
  const trimmed = alias.trim()
  if (trimmed === '') return { ok: false, code: 'ALIAS_VACIO' }
  // Counted in code points, as the database's char_length counts them.
  if (Array.from(trimmed).length > MAX_ALIAS_LENGTH) return { ok: false, code: 'ALIAS_LARGO' }
  if (!AVATARS.has(avatar)) return { ok: false, code: 'AVATAR_DESCONOCIDO' }
  return { ok: true, value: { alias: trimmed, avatar, consentVersion } }
}
