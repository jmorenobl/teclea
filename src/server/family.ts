// Use cases of a family's profiles: the adult creates, lists, deletes and limits them.
import { validateProfile } from '../game/profile.ts'
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
import { CONSENT_COLUMNS, familyGames, toConsent } from './family-data.ts'
import type { CreateProfileCode, FamilyData, NewProfile, Outcome, Profile, ReadCode } from './model.ts'

/** How many profiles a family may have. */
const MAX_PROFILES = 6

/** Postgres code for a value that is not a valid uuid: no profile can have that id. */
const INVALID_TEXT_REPRESENTATION = '22P02'

/** The columns a Profile is read from. */
const PROFILE_COLUMNS = 'id, alias, avatar, daily_limit_minutes'

interface ProfileRow {
  readonly id: string
  readonly alias: string
  readonly avatar: string
  readonly daily_limit_minutes: number | null
}

function toProfile(row: ProfileRow): Profile {
  return { id: row.id, alias: row.alias, avatar: row.avatar, dailyLimitMinutes: row.daily_limit_minutes }
}

/** Creates a profile in the signed-in adult's family, with their consent. */
export async function createProfile(backend: Backend, profile: NewProfile): Promise<Outcome<Profile, CreateProfileCode>> {
  const valid = validateProfile(profile.alias, profile.avatar, profile.consentVersion)
  if (!valid.ok) return valid
  const existing = await backend.from('profiles').select('id', { count: 'exact', head: true })
  if (existing.error !== null) return rejectWithoutSession('counting the profiles', existing.error)
  if ((existing.count ?? 0) >= MAX_PROFILES) return { ok: false, code: 'LIMITE_PERFILES' }
  const { alias, avatar, consentVersion } = valid.value
  const inserted = await backend
    .from('profiles')
    .insert({ alias, avatar, consent_version: consentVersion })
    .select(PROFILE_COLUMNS)
    .single()
  if (inserted.error !== null) {
    if (inserted.error.code === 'WRITE_CONFLICT') return { ok: false, code: 'ALIAS_REPETIDO' }
    return rejectWithoutSession('creating the profile', inserted.error)
  }
  return { ok: true, value: toProfile(inserted.data) }
}

/** The profiles of the signed-in adult's family. */
export async function listProfiles(backend: Backend): Promise<Outcome<readonly Profile[], 'SIN_SESION'>> {
  const listed = await backend.from('profiles').select(PROFILE_COLUMNS).order('created_at').order('id')
  if (listed.error !== null) return rejectWithoutSession('listing the profiles', listed.error)
  return { ok: true, value: listed.data.map(toProfile) }
}

/** Deletes a profile and all its games; answers the deleted profile's id. */
export async function deleteProfile(backend: Backend, profileId: string): Promise<Outcome<string, ReadCode>> {
  // Games go with the profile through the foreign key's on delete cascade.
  const deleted = await backend.from('profiles').delete().eq('id', profileId).select('id')
  if (deleted.error !== null) {
    if (deleted.error.code === INVALID_TEXT_REPRESENTATION) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
    return rejectWithoutSession('deleting the profile', deleted.error)
  }
  const row = deleted.data.at(0)
  if (row === undefined) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
  return { ok: true, value: row.id }
}

/** Sets how many minutes a day a profile may play; null removes the limit. */
export async function setDailyLimit(backend: Backend, profileId: string, minutes: number | null): Promise<Outcome<Profile, ReadCode>> {
  const updated = await backend
    .from('profiles')
    .update({ daily_limit_minutes: minutes })
    .eq('id', profileId)
    .select(PROFILE_COLUMNS)
  if (updated.error !== null) {
    if (updated.error.code === INVALID_TEXT_REPRESENTATION) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
    return rejectWithoutSession('setting the daily limit', updated.error)
  }
  const row = updated.data.at(0)
  if (row === undefined) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
  return { ok: true, value: toProfile(row) }
}

/** Everything stored about the signed-in adult's family. */
export async function exportFamilyData(backend: Backend): Promise<Outcome<FamilyData, 'SIN_SESION'>> {
  const listed = await backend
    .from('profiles')
    .select(`${PROFILE_COLUMNS}, ${CONSENT_COLUMNS}`)
    .order('created_at')
    .order('id')
  if (listed.error !== null) return rejectWithoutSession('reading the family data', listed.error)
  const games = await familyGames(backend)
  if (!games.ok) return games
  const profiles = listed.data.map(toProfile)
  const consents = listed.data.map(toConsent)
  return { ok: true, value: { profiles, games: games.value, consents } }
}
