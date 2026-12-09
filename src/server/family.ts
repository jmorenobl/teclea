// Use cases of a family's profiles: the adult creates, lists, deletes and limits them.
import { validateProfile } from '../game/profile.ts'
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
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
export function setDailyLimit(_backend: Backend, _profileId: string, _minutes: number | null): Promise<Outcome<Profile, ReadCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: { id: 'a', alias: 'a', avatar: 'a', dailyLimitMinutes: 1 } }) | return Promise.resolve({ ok: false, code: 'PERFIL_NO_ENCONTRADO' })
}

/** Everything stored about the signed-in adult's family. */
export async function exportFamilyData(backend: Backend): Promise<Outcome<FamilyData, 'SIN_SESION'>> {
  const listed = await backend
    .from('profiles')
    .select(`${PROFILE_COLUMNS}, consent_given_by, consent_version, consent_given_at`)
    .order('created_at')
    .order('id')
  if (listed.error !== null) return rejectWithoutSession('reading the family data', listed.error)
  const profiles = listed.data.map(toProfile)
  const consents = listed.data.map((row) => ({
    profileId: row.id,
    givenBy: row.consent_given_by,
    textVersion: row.consent_version,
    givenAt: row.consent_given_at,
  }))
  const games = await familyGames(backend)
  if (!games.ok) return games
  return { ok: true, value: { profiles, games: games.value, consents } }
}

/** Every stored game of the signed-in adult's family, oldest first. */
async function familyGames(backend: Backend): Promise<Outcome<FamilyData['games'], 'SIN_SESION'>> {
  const listed = await backend
    .from('games')
    .select('profile_id, level, hits, keystrokes, seconds, played_on, played_at')
    .order('played_at')
    .order('id')
  if (listed.error !== null) return rejectWithoutSession('reading the family games', listed.error)
  const games = listed.data.map((row) => ({
    profileId: row.profile_id,
    level: row.level,
    hits: row.hits,
    keystrokes: row.keystrokes,
    seconds: row.seconds,
    playedOn: row.played_on,
    playedAt: row.played_at,
  }))
  return { ok: true, value: games }
}
