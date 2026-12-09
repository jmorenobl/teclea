// Reading the games of a profile of the signed-in adult's family, for the panel.
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
import type { DayRange, Outcome, ReadCode } from './model.ts'
import { findOwnProfile } from './own-profile.ts'

interface ProfileGame {
  /** Local date, YYYY-MM-DD. */
  readonly date: string
  readonly seconds: number
  readonly hits: number
  readonly keystrokes: number
}

/** The games of an own profile, only those played within the range when one is given. */
export async function readProfileGames(backend: Backend, profileId: string, days?: DayRange): Promise<Outcome<readonly ProfileGame[], ReadCode>> {
  const profile = await findOwnProfile(backend, profileId)
  if (!profile.ok) return profile
  const query = backend.from('games').select('played_on, seconds, hits, keystrokes').eq('profile_id', profileId)
  const listed = days === undefined ? await query : await query.gte('played_on', days.from).lte('played_on', days.to)
  if (listed.error !== null) return rejectWithoutSession('reading the games', listed.error)
  const games = listed.data.map((row) => ({ date: row.played_on, seconds: row.seconds, hits: row.hits, keystrokes: row.keystrokes }))
  return { ok: true, value: games }
}
