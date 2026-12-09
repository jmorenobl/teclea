// Reading what a profile's stored games add up to: the levels passed and the best stars per level.
import { computeResult, updateBestStars } from '../game/result.ts'
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
import type { Outcome, ReadCode } from './model.ts'
import { findOwnProfile } from './own-profile.ts'

interface StoredGame {
  readonly level: string
  readonly hits: number
  readonly keystrokes: number
}

interface PlayedLevels {
  /** Levels passed, in the order they were first passed. */
  readonly passed: readonly string[]
  /** Best star count of each level played, in the order they were first played. */
  readonly best: ReadonlyMap<string, number>
}

/** What a profile's stored games add up to: the levels passed and the best stars per level. */
function summarize(games: readonly StoredGame[]): PlayedLevels {
  const passed = new Set<string>()
  const best = new Map<string, number>()
  for (const game of games) {
    const result = computeResult(game.hits, game.keystrokes)
    if (!result.ok) continue
    if (result.passed) passed.add(game.level)
    best.set(game.level, updateBestStars(best.get(game.level) ?? 0, result.stars))
  }
  return { passed: [...passed], best }
}

/** The levels a profile's stored games add up to. */
export async function playedLevels(backend: Backend, profileId: string): Promise<Outcome<PlayedLevels, 'SIN_SESION'>> {
  const listed = await backend
    .from('games')
    .select('level, hits, keystrokes')
    .eq('profile_id', profileId)
    .order('played_at')
    .order('id')
  if (listed.error !== null) return rejectWithoutSession('reading the games', listed.error)
  return { ok: true, value: summarize(listed.data) }
}

/** The levels an own profile's stored games add up to. */
export async function ownPlayedLevels(backend: Backend, profileId: string): Promise<Outcome<PlayedLevels, ReadCode>> {
  const profile = await findOwnProfile(backend, profileId)
  if (!profile.ok) return profile
  return playedLevels(backend, profileId)
}
