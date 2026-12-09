// Reading a profile of the signed-in adult's family for a page: another family's profile, or an id
// that is not one, is a 404. The database decides what the adult can read (row level security).
import { notFound } from 'next/navigation'
import { canStartGame, dayStreak } from '../game/index.ts'
import { exportFamilyData, listProfiles } from '../server/index.ts'
import type { Profile } from '../server/model.ts'
import type { Adult } from './auth.ts'
import { localDay } from './today.ts'

export async function familyProfile(adult: Adult, profileId: string): Promise<Profile> {
  const listed = await listProfiles(adult.backend)
  const profile = listed.ok ? listed.value.find((p) => p.id === profileId) : undefined
  if (profile === undefined) notFound()
  return profile
}

export interface PlayDay {
  /** Days in a row with a finished game, up to today. */
  readonly streak: number
  /** Whether the daily limit still lets a game start today. */
  readonly canPlay: boolean
  /** Games the profile has finished, ever. */
  readonly gamesPlayed: number
}

/** Today's streak and daily limit of a profile, from its stored games. */
export async function playDay(adult: Adult, profile: Profile): Promise<PlayDay> {
  const today = localDay(new Date())
  const data = await exportFamilyData(adult.backend)
  const games = data.ok ? data.value.games.filter((game) => game.profileId === profile.id) : []
  const streak = dayStreak(games.map((game) => ({ date: game.playedOn, finished: true })), today)
  const allowed = canStartGame(profile.dailyLimitMinutes, games.map((game) => ({ date: game.playedOn, seconds: game.seconds })), today)
  return { streak, canPlay: allowed.ok, gamesPlayed: games.length }
}
