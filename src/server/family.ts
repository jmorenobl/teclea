// Use cases of a family's profiles: the adult creates, lists, deletes and limits them.
import type { Backend } from './backend.ts'
import type { CreateProfileCode, FamilyData, NewProfile, Outcome, Profile, ReadCode } from './model.ts'

/** Creates a profile in the signed-in adult's family, with their consent. */
export function createProfile(_backend: Backend, _profile: NewProfile): Promise<Outcome<Profile, CreateProfileCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: { id: 'a', alias: 'a', avatar: 'a', dailyLimitMinutes: 1 } }) | return Promise.resolve({ ok: false, code: 'ALIAS_REPETIDO' })
}

/** The profiles of the signed-in adult's family. */
export function listProfiles(_backend: Backend): Promise<Outcome<readonly Profile[], 'SIN_SESION'>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: [{ id: 'a', alias: 'a', avatar: 'a', dailyLimitMinutes: 1 }] }) | return Promise.resolve({ ok: false, code: 'SIN_SESION' })
}

/** Deletes a profile and all its games; answers the deleted profile's id. */
export function deleteProfile(_backend: Backend, _profileId: string): Promise<Outcome<string, ReadCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: 'a' }) | return Promise.resolve({ ok: false, code: 'PERFIL_NO_ENCONTRADO' })
}

/** Sets how many minutes a day a profile may play; null removes the limit. */
export function setDailyLimit(_backend: Backend, _profileId: string, _minutes: number | null): Promise<Outcome<Profile, ReadCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: { id: 'a', alias: 'a', avatar: 'a', dailyLimitMinutes: 1 } }) | return Promise.resolve({ ok: false, code: 'PERFIL_NO_ENCONTRADO' })
}

/** Everything stored about the signed-in adult's family. */
export function exportFamilyData(_backend: Backend): Promise<Outcome<FamilyData, 'SIN_SESION'>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: { profiles: [{ id: 'a', alias: 'a', avatar: 'a', dailyLimitMinutes: 1 }], games: [{ profileId: 'a', level: 'a', hits: 1, keystrokes: 1, seconds: 1, playedOn: 'a', playedAt: 'a' }], consents: [{ profileId: 'a', givenBy: 'a', textVersion: 'a', givenAt: 'a' }] } }) | return Promise.resolve({ ok: false, code: 'SIN_SESION' })
}
