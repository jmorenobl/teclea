// The family's stored data as the adult downloads it: consents and games read from their rows.
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
import type { FamilyData, Outcome } from './model.ts'

type FamilyConsent = FamilyData['consents'][number]

/** The consent columns of a profile row. */
export const CONSENT_COLUMNS = 'consent_given_by, consent_version, consent_given_at'

interface ConsentRow {
  readonly id: string
  readonly consent_given_by: string
  readonly consent_version: string
  readonly consent_given_at: string
}

/** The consent recorded in a profile row. */
export function toConsent(row: ConsentRow): FamilyConsent {
  return {
    profileId: row.id,
    givenBy: row.consent_given_by,
    textVersion: row.consent_version,
    givenAt: row.consent_given_at,
  }
}

/** Every stored game of the signed-in adult's family, oldest first. */
export async function familyGames(backend: Backend): Promise<Outcome<FamilyData['games'], 'SIN_SESION'>> {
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
