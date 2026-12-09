// Use cases of a profile's games: saving a finished game and reading its progress.
import { openLevels } from '../game/progress.ts'
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
import type { FinishGameCode, GamePlay, GameSaved, Outcome, ProfileProgress, ReadCode } from './model.ts'

/** Postgres code for a value that is not a valid uuid: no profile can have that id. */
const INVALID_TEXT_REPRESENTATION = '22P02'

/** Saves a finished game in the profile: its result, its best stars, the levels it opens and its tallies. */
export function finishGame(_backend: Backend, _profileId: string, _play: GamePlay): Promise<Outcome<GameSaved, FinishGameCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: { accuracy: 1, stars: 1, passed: true } }) | return Promise.resolve({ ok: false, code: 'NIVEL_CERRADO' })
}

/**
 * Whether the profile belongs to the signed-in adult's family. Row level security hides
 * the profiles of other families, so one of another family reads as not found.
 */
async function findOwnProfile(backend: Backend, profileId: string): Promise<Outcome<string, ReadCode>> {
  const found = await backend.from('profiles').select('id').eq('id', profileId).maybeSingle()
  if (found.error !== null) {
    if (found.error.code === INVALID_TEXT_REPRESENTATION) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
    return rejectWithoutSession('reading the profile', found.error)
  }
  if (found.data === null) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
  return { ok: true, value: found.data.id }
}

/** The levels open to a profile and its best stars in each level played. */
export async function progressOf(backend: Backend, profileId: string): Promise<Outcome<ProfileProgress, ReadCode>> {
  const profile = await findOwnProfile(backend, profileId)
  if (!profile.ok) return profile
  // No use case stores a game yet, so the profile has passed no level and has no best marks.
  return { ok: true, value: { open: openLevels([]), best: [] } }
}
