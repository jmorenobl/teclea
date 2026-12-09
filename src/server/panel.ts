// The adult's panel of a profile: practice, accuracy and speed, hard keys and current level.
import { dailyMinutes } from '../game/practice.ts'
import { weakKeys } from '../game/review.ts'
import { mergeTallies } from '../game/tally.ts'
import { weeklyStats } from '../game/weekly.ts'
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
import type { DayMinutes, DayRange, Outcome, ReadCode, WeekStats } from './model.ts'
import { findOwnProfile } from './own-profile.ts'
import { readProfileGames } from './profile-games.ts'

/** Minutes played each day of the range (seconds added up, rounded down), days without games too. */
export async function practiceMinutes(backend: Backend, profileId: string, days: DayRange): Promise<Outcome<readonly DayMinutes[], ReadCode>> {
  const games = await readProfileGames(backend, profileId, days)
  if (!games.ok) return games
  return { ok: true, value: dailyMinutes(games.value, days.from, days.to) }
}

/** Accuracy and speed of each week played, Monday to Sunday, oldest first. */
export async function weeklyProgress(backend: Backend, profileId: string): Promise<Outcome<readonly WeekStats[], ReadCode>> {
  const games = await readProfileGames(backend, profileId)
  if (!games.ok) return games
  return { ok: true, value: weeklyStats(games.value) }
}

/** The keys the profile finds hardest: its weak keys, worst first. */
export async function hardestKeys(backend: Backend, profileId: string): Promise<Outcome<readonly string[], ReadCode>> {
  const profile = await findOwnProfile(backend, profileId)
  if (!profile.ok) return profile
  const listed = await backend.from('game_tallies').select('char, hits, misses').eq('profile_id', profileId)
  if (listed.error !== null) return rejectWithoutSession('reading the tallies', listed.error)
  return { ok: true, value: weakKeys(mergeTallies(listed.data)) }
}

/** The level the profile is on: the last one open. */
export function currentLevel(_backend: Backend, _profileId: string): Promise<Outcome<string, ReadCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: 'a' }) | return Promise.resolve({ ok: false, code: 'PERFIL_NO_ENCONTRADO' })
}
