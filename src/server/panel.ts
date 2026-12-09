// The adult's panel of a profile: practice, accuracy and speed, hard keys and current level.
import { dailyMinutes } from '../game/practice.ts'
import { weeklyStats } from '../game/weekly.ts'
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
import type { DayMinutes, DayRange, Outcome, ReadCode, WeekStats } from './model.ts'
import { findOwnProfile } from './own-profile.ts'

/** Minutes played each day of the range (seconds added up, rounded down), days without games too. */
export async function practiceMinutes(backend: Backend, profileId: string, days: DayRange): Promise<Outcome<readonly DayMinutes[], ReadCode>> {
  const profile = await findOwnProfile(backend, profileId)
  if (!profile.ok) return profile
  const listed = await backend
    .from('games')
    .select('played_on, seconds')
    .eq('profile_id', profileId)
    .gte('played_on', days.from)
    .lte('played_on', days.to)
  if (listed.error !== null) return rejectWithoutSession('reading the games', listed.error)
  const games = listed.data.map((row) => ({ date: row.played_on, seconds: row.seconds }))
  return { ok: true, value: dailyMinutes(games, days.from, days.to) }
}

/** Accuracy and speed of each week played, Monday to Sunday, oldest first. */
export async function weeklyProgress(backend: Backend, profileId: string): Promise<Outcome<readonly WeekStats[], ReadCode>> {
  const profile = await findOwnProfile(backend, profileId)
  if (!profile.ok) return profile
  const listed = await backend.from('games').select('played_on, seconds, hits, keystrokes').eq('profile_id', profileId)
  if (listed.error !== null) return rejectWithoutSession('reading the games', listed.error)
  const games = listed.data.map((row) => ({ date: row.played_on, seconds: row.seconds, hits: row.hits, keystrokes: row.keystrokes }))
  return { ok: true, value: weeklyStats(games) }
}

/** The keys the profile finds hardest: its weak keys, worst first. */
export function hardestKeys(_backend: Backend, _profileId: string): Promise<Outcome<readonly string[], ReadCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: ['a'] }) | return Promise.resolve({ ok: false, code: 'PERFIL_NO_ENCONTRADO' })
}

/** The level the profile is on: the last one open. */
export function currentLevel(_backend: Backend, _profileId: string): Promise<Outcome<string, ReadCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: 'a' }) | return Promise.resolve({ ok: false, code: 'PERFIL_NO_ENCONTRADO' })
}
