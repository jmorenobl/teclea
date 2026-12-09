// Steps shared by the family, panel and demo scenarios (features/08 to 10).
// Dados prepare data through the interface, as the adult they belong to, and check nothing;
// the assert* helpers are Entonces steps.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { adminClient, backendConfigFromEnv, userClient, type Backend, type BackendConfig } from '../src/server/backend.ts'
import { createProfile, finishGame, listProfiles, progressOf } from '../src/server/index.ts'
import type { GamePlay, Outcome, Profile } from '../src/server/model.ts'
import { list } from './steps.ts'

export interface Adult {
  /** Auth user id of the adult. */
  readonly id: string
  readonly backend: Backend
}

/** The consent text version the adult accepts when a step says "y su consentimiento". */
export const CONSENT_VERSION = '2026-12'

/** The day the steps play on when the scenario does not name one. */
const DAY = '2026-12-09'

export function config(): BackendConfig {
  return backendConfigFromEnv()
}

/** Dado que "<name>" ha iniciado sesión: a new adult, with a unique email, signed in on their own client. */
export async function signedIn(name: string): Promise<Adult> {
  const backendConfig = config()
  const email = `${name.toLowerCase()}-${randomUUID()}@teclea.test`
  const password = randomUUID()
  const created = await adminClient(backendConfig).createUser({ email, password, name, data: { emailVerified: true } })
  const backend = userClient(backendConfig)
  await backend.auth.signIn.email({ email, password })
  return { id: created.data.user?.id ?? '', backend }
}

/** Dado que nadie ha iniciado sesión. */
export function nobody(): Backend {
  return userClient(config())
}

/** The id of a created profile, or '' when it was not created (a Dado checks nothing). */
function idOf(created: Outcome<Profile, string>): string {
  return created.ok ? created.value.id : ''
}

/** Dado que su familia tiene los perfiles "<aliases>": answers their ids, in the same order. */
export async function withProfiles(adult: Adult, aliases: string): Promise<string[]> {
  const ids: string[] = []
  for (const alias of list(aliases)) {
    ids.push(idOf(await createProfile(adult.backend, { alias, avatar: 'zorro', consentVersion: CONSENT_VERSION })))
  }
  return ids
}

/** Dado que la familia de "<name>" tiene los perfiles "<aliases>". */
export async function familyWithProfiles(name: string, aliases: string): Promise<{ adult: Adult; ids: string[] }> {
  const adult = await signedIn(name)
  return { adult, ids: await withProfiles(adult, aliases) }
}

/** A game of the scenario, played on the given day. */
export function game(level: string, counts: { hits: number; keystrokes: number; seconds: number }, playedOn = DAY, minute = 0): GamePlay {
  return { level, ...counts, tallies: [], playedOn, playedAt: `${playedOn}T10:${String(minute).padStart(2, '0')}:00Z` }
}

/** Dado que "<alias>" ha jugado "<count>" partidas. */
export async function playGames(backend: Backend, profileId: string, count: number): Promise<void> {
  for (let minute = 0; minute < count; minute++) {
    await finishGame(backend, profileId, game('1-1', { hits: 95, keystrokes: 100, seconds: 60 }, DAY, minute))
  }
}

/** Entonces se rechaza con el código "<code>". */
export function assertRejected(outcome: Outcome<unknown, string>, code: string): void {
  assert.equal(outcome.ok ? 'accepted' : outcome.code, code)
}

/** Entonces los perfiles de su familia son "<aliases>", from what a listing answered. */
export function assertAliases(profiles: Outcome<readonly Profile[], string>, aliases: string): void {
  assert.ok(profiles.ok, `the listing was rejected with ${profiles.ok ? '' : profiles.code}`)
  assert.deepEqual(
    profiles.value.map((profile) => profile.alias),
    list(aliases),
  )
}

/** Entonces los perfiles de su familia son "<aliases>", listing them now. */
export async function assertFamilyProfiles(backend: Backend, aliases: string): Promise<void> {
  assertAliases(await listProfiles(backend), aliases)
}

/** The profile with this alias in the family, failing if it is not there (Entonces only). */
export async function profileNamed(backend: Backend, alias: string): Promise<Profile> {
  const profiles = await listProfiles(backend)
  assert.ok(profiles.ok, `the listing was rejected with ${profiles.ok ? '' : profiles.code}`)
  const profile = profiles.value.find((entry) => entry.alias === alias)
  assert.ok(profile, `no profile "${alias}"`)
  return profile
}

/** Entonces los niveles abiertos de "<alias>" son "<levels>". */
export async function assertOpenLevels(backend: Backend, profileId: string, levels: string): Promise<void> {
  const progress = await progressOf(backend, profileId)
  assert.ok(progress.ok, `the progress was rejected with ${progress.ok ? '' : progress.code}`)
  assert.deepEqual(progress.value.open, list(levels))
}
