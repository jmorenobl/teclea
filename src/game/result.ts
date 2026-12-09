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

export function computeResult(_hits: number, _keystrokes: number): GameResult | Rejection<'PARTIDA_VACIA'> {
  throw new Error('lictor: no implementado') // lictor-impostor: return { ok: true, accuracy: 1, passed: true, stars: 1 } | return { ok: true, accuracy: 2, passed: false, stars: 2 }
}

/** Speed shown to the player: hits / 5 per minute, rounded down. */
export function computeSpeed(_hits: number, _seconds: number): number {
  throw new Error('lictor: no implementado') // lictor-impostor: return 1 | return 2
}

export function isLevelPassed(_goal: LevelGoal, _play: TimedPlay): boolean {
  throw new Error('lictor: no implementado') // lictor-impostor: return true | return false
}

export function updateBestStars(_best: number, _stars: number): number {
  throw new Error('lictor: no implementado') // lictor-impostor: return 1 | return 2
}
