// Use cases of a family's profiles: the adult creates, lists, deletes and limits them.
import { validateProfile } from '../game/profile.ts'
import type { Backend } from './backend.ts'
import type { CreateProfileCode, FamilyData, NewProfile, Outcome, Profile, ReadCode } from './model.ts'

/** How many profiles a family may have. */
const MAX_PROFILES = 6

/** The columns a Profile is read from. */
const PROFILE_COLUMNS = 'id, alias, avatar, daily_limit_minutes'

interface ProfileRow {
  readonly id: string
  readonly alias: string
  readonly avatar: string
  readonly daily_limit_minutes: number | null
}

interface DataError {
  readonly code: string
  readonly message: string
}

function toProfile(row: ProfileRow): Profile {
  return { id: row.id, alias: row.alias, avatar: row.avatar, dailyLimitMinutes: row.daily_limit_minutes }
}

/** Without a session the client is anon, which has no grant on the family's tables. */
function isWithoutSession(error: DataError): boolean {
  return error.code === '42501'
}

/** An error no domain code describes: the backend failed, not the request. */
function unexpected(action: string, error: DataError): Error {
  return new Error(`${action}: ${error.code} ${error.message}`)
}

/** Creates a profile in the signed-in adult's family, with their consent. */
export async function createProfile(backend: Backend, profile: NewProfile): Promise<Outcome<Profile, CreateProfileCode>> {
  const valid = validateProfile(profile.alias, profile.avatar, profile.consentVersion)
  if (!valid.ok) return valid
  const existing = await backend.from('profiles').select('id', { count: 'exact', head: true })
  if (existing.error !== null) {
    if (isWithoutSession(existing.error)) return { ok: false, code: 'SIN_SESION' }
    throw unexpected('counting the profiles', existing.error)
  }
  if ((existing.count ?? 0) >= MAX_PROFILES) return { ok: false, code: 'LIMITE_PERFILES' }
  const { alias, avatar, consentVersion } = valid.value
  const inserted = await backend
    .from('profiles')
    .insert({ alias, avatar, consent_version: consentVersion })
    .select(PROFILE_COLUMNS)
    .single()
  if (inserted.error !== null) {
    if (isWithoutSession(inserted.error)) return { ok: false, code: 'SIN_SESION' }
    if (inserted.error.code === 'WRITE_CONFLICT') return { ok: false, code: 'ALIAS_REPETIDO' }
    throw unexpected('creating the profile', inserted.error)
  }
  return { ok: true, value: toProfile(inserted.data) }
}

/** The profiles of the signed-in adult's family. */
export async function listProfiles(backend: Backend): Promise<Outcome<readonly Profile[], 'SIN_SESION'>> {
  const listed = await backend.from('profiles').select(PROFILE_COLUMNS).order('created_at').order('id')
  if (listed.error !== null) {
    if (isWithoutSession(listed.error)) return { ok: false, code: 'SIN_SESION' }
    throw unexpected('listing the profiles', listed.error)
  }
  return { ok: true, value: listed.data.map(toProfile) }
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
