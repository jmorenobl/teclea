// Use cases of a profile's games: saving a finished game and reading its progress.
import type { Backend } from './backend.ts'
import type { FinishGameCode, GamePlay, GameSaved, Outcome, ProfileProgress, ReadCode } from './model.ts'

/** Saves a finished game in the profile: its result, its best stars, the levels it opens and its tallies. */
export function finishGame(_backend: Backend, _profileId: string, _play: GamePlay): Promise<Outcome<GameSaved, FinishGameCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: { accuracy: 1, stars: 1, passed: true } }) | return Promise.resolve({ ok: false, code: 'NIVEL_CERRADO' })
}

/** The levels open to a profile and its best stars in each level played. */
export function progressOf(_backend: Backend, _profileId: string): Promise<Outcome<ProfileProgress, ReadCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: { open: ['a'], best: [{ level: 'a', stars: 1 }] } }) | return Promise.resolve({ ok: false, code: 'PERFIL_NO_ENCONTRADO' })
}
