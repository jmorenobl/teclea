// The adult's panel of a profile: practice, accuracy and speed, hard keys and current level.
import { dailyMinutes } from '../game/practice.ts'
import { levelOn } from '../game/progress.ts'
import { weakKeys } from '../game/review.ts'
import { weeklyStats } from '../game/weekly.ts'
import type { Backend } from './backend.ts'
import type { DayMinutes, DayRange, Outcome, ReadCode, WeekStats } from './model.ts'
import { ownPlayedLevels } from './played-levels.ts'
import { readProfileGames } from './profile-games.ts'
import { readProfileTallies } from './profile-tallies.ts'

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
  const tallies = await readProfileTallies(backend, profileId)
  if (!tallies.ok) return tallies
  return { ok: true, value: weakKeys(tallies.value) }
}

/** The level the profile is on: the last one open. */
export async function currentLevel(backend: Backend, profileId: string): Promise<Outcome<string, ReadCode>> {
  const played = await ownPlayedLevels(backend, profileId)
  if (!played.ok) return played
  return { ok: true, value: levelOn(played.value.passed) }
}
