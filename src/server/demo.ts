// The demo family, for the contest jury: a fixed auth user with a seeded profile.
// serviceClient and adminClient are used here only, and only on the demo user's own rows.
import { randomUUID } from 'node:crypto'
import { adminClient, serviceClient, type Backend, type BackendConfig } from './backend.ts'
import type { Outcome } from './model.ts'

/** The demo adult's auth email: a reserved domain, so it can never reach a real mailbox. */
const DEMO_EMAIL = 'demo@teclea.invalid'
const DEMO_NAME = 'Demo'

/** The consent text version the demo family is seeded with. */
const DEMO_CONSENT_VERSION = '2026-12'

/** The seeded profile and the levels it has passed, each with one passing game. */
const DEMO_ALIAS = 'Leo'
const DEMO_AVATAR = 'zorro'
const DEMO_PASSED_LEVELS = ['1-1', '1-2', '1-3', '1-jefe']
const DEMO_PLAYED_ON = '2026-12-01'

/** A fresh password for each entry: nothing secret is kept between entries. */
function newPassword(): string {
  return `${randomUUID()}${randomUUID()}`
}

/** The demo adult's auth user id, creating the user when it does not exist yet. */
async function demoUserId(config: BackendConfig): Promise<string> {
  const admin = adminClient(config)
  const found = await admin.listUsers({ search: { field: 'email', value: DEMO_EMAIL }, limit: 50 })
  if (found.error !== null) throw new Error(`finding the demo user: ${found.error.message}`)
  const existing = found.data.users.find((user) => user.email?.toLowerCase() === DEMO_EMAIL)
  if (existing !== undefined) return existing.id
  const created = await admin.createUser({
    email: DEMO_EMAIL,
    password: newPassword(),
    name: DEMO_NAME,
    data: { emailVerified: true },
  })
  if (created.error !== null || created.data.user === null) {
    throw new Error(`creating the demo user: ${created.error?.message ?? 'no user answered'}`)
  }
  return created.data.user.id
}

/** Deletes the demo family's profiles (their games and tallies go by cascade) and seeds it again. */
async function seedDemo(config: BackendConfig, ownerId: string): Promise<void> {
  const service = serviceClient(config)
  const deleted = await service.from('profiles').delete().eq('owner_id', ownerId)
  if (deleted.error !== null) throw new Error(`clearing the demo family: ${deleted.error.message}`)
  const profile = await service
    .from('profiles')
    .insert({
      owner_id: ownerId,
      alias: DEMO_ALIAS,
      avatar: DEMO_AVATAR,
      consent_version: DEMO_CONSENT_VERSION,
      consent_given_by: ownerId,
    })
    .select('id')
    .single()
  if (profile.error !== null) throw new Error(`seeding the demo profile: ${profile.error.message}`)
  const games = DEMO_PASSED_LEVELS.map((level, index) => ({
    owner_id: ownerId,
    profile_id: profile.data.id,
    level,
    hits: 95,
    keystrokes: 100,
    seconds: 60,
    played_on: DEMO_PLAYED_ON,
    played_at: `${DEMO_PLAYED_ON}T10:${String(index).padStart(2, '0')}:00Z`,
  }))
  const inserted = await service.from('games').insert(games)
  if (inserted.error !== null) throw new Error(`seeding the demo games: ${inserted.error.message}`)
}

/** Signs the given client, with no session, in as the demo family's adult and answers it. */
export async function enterDemo(backend: Backend, config: BackendConfig): Promise<Outcome<Backend, 'SIN_SESION'>> {
  const userId = await demoUserId(config)
  await seedDemo(config, userId)
  const password = newPassword()
  const reset = await adminClient(config).setUserPassword({ userId, newPassword: password })
  if (reset.error !== null) throw new Error(`setting the demo password: ${reset.error.message}`)
  const signedIn = await backend.auth.signIn.email({ email: DEMO_EMAIL, password })
  if (signedIn.error !== null) return { ok: false, code: 'SIN_SESION' }
  return { ok: true, value: backend }
}

/** Leaves the demo family as it was seeded: deletes what was played in it and seeds it again. */
export async function restoreDemo(config: BackendConfig): Promise<void> {
  await seedDemo(config, await demoUserId(config))
}
