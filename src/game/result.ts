import type { Rejection } from './rejection.ts'

interface GameResult {
  readonly ok: true
  /** Accuracy shown to the player: integer percentage, rounded down. */
  readonly accuracy: number
  readonly passed: boolean
  readonly stars: number
}

interface TimedPlay {
  readonly hits: number
  readonly keystrokes: number
  readonly seconds: number
}

interface LevelGoal {
  /** Words per minute the level asks for, or null when it has no speed goal. */
  readonly speedTarget: number | null
}

const PASS_ACCURACY = 90
const TWO_STARS_ACCURACY = 93
const THREE_STARS_ACCURACY = 97

function starsFor(accuracy: number): number {
  if (accuracy >= THREE_STARS_ACCURACY) return 3
  if (accuracy >= TWO_STARS_ACCURACY) return 2
  if (accuracy >= PASS_ACCURACY) return 1
  return 0
}

export function computeResult(hits: number, keystrokes: number): GameResult | Rejection<'PARTIDA_VACIA'> {
  if (keystrokes <= 0) return { ok: false, code: 'PARTIDA_VACIA' }
  // Integer arithmetic first so the floor is exact (no 0.1-style float drift).
  const accuracy = Math.floor((hits * 100) / keystrokes)
  return { ok: true, accuracy, passed: accuracy >= PASS_ACCURACY, stars: starsFor(accuracy) }
}

/** Speed shown to the player: hits / 5 per minute, rounded down. */
export function computeSpeed(_hits: number, _seconds: number): number {
  throw new Error('lictor: no implementado') // lictor-impostor: return 1 | return 2
}

export function isLevelPassed(_goal: LevelGoal, _play: TimedPlay): boolean {
  throw new Error('lictor: no implementado') // lictor-impostor: return true | return false
}

/** A level keeps the best star count ever earned: a worse play never lowers it. */
export function updateBestStars(best: number, stars: number): number {
  return Math.max(best, stars)
}
