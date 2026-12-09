// Use cases of a profile's games: saving a finished game and reading its progress.
import { openLevels, recordLevel } from '../game/progress.ts'
import { computeResult } from '../game/result.ts'
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
import type { FinishGameCode, GamePlay, GameSaved, Outcome, ProfileProgress, ReadCode } from './model.ts'
import { findOwnProfile } from './own-profile.ts'
import { ownPlayedLevels, playedLevels } from './played-levels.ts'
import { saveGameTallies } from './profile-tallies.ts'

/** Saves a finished game in the profile: its result, its best stars, the levels it opens and its tallies. */
export async function finishGame(backend: Backend, profileId: string, play: GamePlay): Promise<Outcome<GameSaved, FinishGameCode>> {
  const profile = await findOwnProfile(backend, profileId)
  if (!profile.ok) return profile
  const result = computeResult(play.hits, play.keystrokes)
  if (!result.ok) return result
  const played = await playedLevels(backend, profileId)
  if (!played.ok) return played
  const recorded = recordLevel(played.value.passed, play.level, result.passed)
  if (!recorded.ok) return recorded
  const inserted = await backend
    .from('games')
    .insert({
      profile_id: profileId,
      level: play.level,
      hits: play.hits,
      keystrokes: play.keystrokes,
      seconds: play.seconds,
      played_on: play.playedOn,
      played_at: play.playedAt,
    })
    .select('id')
    .single()
  if (inserted.error !== null) return rejectWithoutSession('saving the game', inserted.error)
  const saved = await saveGameTallies(backend, profileId, inserted.data.id, play.tallies)
  if (!saved.ok) return saved
  return { ok: true, value: { accuracy: result.accuracy, stars: result.stars, passed: result.passed } }
}

/** The levels open to a profile and its best stars in each level played. */
export async function progressOf(backend: Backend, profileId: string): Promise<Outcome<ProfileProgress, ReadCode>> {
  const played = await ownPlayedLevels(backend, profileId)
  if (!played.ok) return played
  const best = [...played.value.best].map(([level, stars]) => ({ level, stars }))
  return { ok: true, value: { open: openLevels(played.value.passed), best } }
}
