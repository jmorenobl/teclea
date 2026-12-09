// Reading and saving the hits and misses per character of a profile's games.
import { mergeTallies, type CharTally } from '../game/tally.ts'
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
import type { Outcome, ReadCode } from './model.ts'
import { findOwnProfile } from './own-profile.ts'

/** The tallies of an own profile, all its games added up per character. */
export async function readProfileTallies(backend: Backend, profileId: string): Promise<Outcome<readonly CharTally[], ReadCode>> {
  const profile = await findOwnProfile(backend, profileId)
  if (!profile.ok) return profile
  const listed = await backend.from('game_tallies').select('char, hits, misses').eq('profile_id', profileId)
  if (listed.error !== null) return rejectWithoutSession('reading the tallies', listed.error)
  return { ok: true, value: mergeTallies(listed.data) }
}

/** Saves the hits and misses per character of a saved game, one row per character. */
export async function saveGameTallies(backend: Backend, profileId: string, gameId: string, tallies: readonly CharTally[]): Promise<Outcome<null, 'SIN_SESION'>> {
  const rows = mergeTallies(tallies).map((tally) => ({ profile_id: profileId, game_id: gameId, char: tally.char, hits: tally.hits, misses: tally.misses }))
  if (rows.length === 0) return { ok: true, value: null }
  const inserted = await backend.from('game_tallies').insert(rows)
  if (inserted.error !== null) return rejectWithoutSession('saving the tallies', inserted.error)
  return { ok: true, value: null }
}
