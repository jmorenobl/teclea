// Use cases of a profile's games: saving a finished game and reading its progress.
import { openLevels, recordLevel } from '../game/progress.ts'
import { computeResult, updateBestStars } from '../game/result.ts'
import type { Backend } from './backend.ts'
import { rejectWithoutSession } from './data-error.ts'
import type { FinishGameCode, GamePlay, GameSaved, Outcome, ProfileProgress, ReadCode } from './model.ts'

/** Postgres code for a value that is not a valid uuid: no profile can have that id. */
const INVALID_TEXT_REPRESENTATION = '22P02'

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

/**
 * Whether the profile belongs to the signed-in adult's family. Row level security hides
 * the profiles of other families, so one of another family reads as not found.
 */
export async function findOwnProfile(backend: Backend, profileId: string): Promise<Outcome<string, ReadCode>> {
  const found = await backend.from('profiles').select('id').eq('id', profileId).maybeSingle()
  if (found.error !== null) {
    if (found.error.code === INVALID_TEXT_REPRESENTATION) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
    return rejectWithoutSession('reading the profile', found.error)
  }
  if (found.data === null) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
  return { ok: true, value: found.data.id }
}

/** The levels a profile's stored games add up to. */
async function playedLevels(backend: Backend, profileId: string): Promise<Outcome<PlayedLevels, 'SIN_SESION'>> {
  const listed = await backend
    .from('games')
    .select('level, hits, keystrokes')
    .eq('profile_id', profileId)
    .order('played_at')
    .order('id')
  if (listed.error !== null) return rejectWithoutSession('reading the games', listed.error)
  return { ok: true, value: summarize(listed.data) }
}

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
  const inserted = await backend.from('games').insert({
    profile_id: profileId,
    level: play.level,
    hits: play.hits,
    keystrokes: play.keystrokes,
    seconds: play.seconds,
    played_on: play.playedOn,
    played_at: play.playedAt,
  })
  if (inserted.error !== null) return rejectWithoutSession('saving the game', inserted.error)
  return { ok: true, value: { accuracy: result.accuracy, stars: result.stars, passed: result.passed } }
}

/** The levels open to a profile and its best stars in each level played. */
export async function progressOf(backend: Backend, profileId: string): Promise<Outcome<ProfileProgress, ReadCode>> {
  const profile = await findOwnProfile(backend, profileId)
  if (!profile.ok) return profile
  const played = await playedLevels(backend, profileId)
  if (!played.ok) return played
  const best = [...played.value.best].map(([level, stars]) => ({ level, stars }))
  return { ok: true, value: { open: openLevels(played.value.passed), best } }
}
