// Access to a profile of the signed-in adult's family.
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
import type { Outcome, ReadCode } from './model.ts'

/** Postgres code for a value that is not a valid uuid: no profile can have that id. */
const INVALID_TEXT_REPRESENTATION = '22P02'

/**
 * Whether the profile belongs to the signed-in adult's family. Row level security hides
 * the profiles of other families, so one of another family reads as not found.
 */
export async function findOwnProfile(backend: Backend, profileId: string): Promise<Outcome<string, ReadCode>> {
  const found = await backend.from('profiles').select('id').eq('id', profileId).maybeSingle()
  if (found.error !== null) {
    if (found.error.code === INVALID_TEXT_REPRESENTATION) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
    return rejectWithoutSession('reading the profile', found.error)
  }
  if (found.data === null) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
  return { ok: true, value: found.data.id }
}
