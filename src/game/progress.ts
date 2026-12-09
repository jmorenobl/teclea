import type { Rejection } from './rejection.ts'

interface Progress {
  readonly ok: true
  /** Levels passed, such as "1-1" or "1-jefe". */
  readonly passed: readonly string[]
  /** Levels open, in game order. */
  readonly open: readonly string[]
  readonly completed: boolean
}

const WORLDS = ['1', '2', '3', '4', '5', '6']
const STAGES = ['1', '2', '3', 'jefe']

/** Every level, in game order. */
const LEVELS: readonly string[] = WORLDS.flatMap((world) => STAGES.map((stage) => `${world}-${stage}`))

/** A level is open when it is the first one or the level before it has been passed. */
export function openLevels(passed: readonly string[]): readonly string[] {
  const done = new Set(passed)
  return LEVELS.filter((level) => {
    const previous = LEVELS[LEVELS.indexOf(level) - 1]
    return previous === undefined || done.has(previous)
  })
}

export function recordLevel(
  _passed: readonly string[],
  _level: string,
  _succeeded: boolean,
): Progress | Rejection<'NIVEL_DESCONOCIDO' | 'NIVEL_CERRADO'> {
  throw new Error('lictor: no implementado') // lictor-impostor: return { ok: true, passed: ['a'], open: ['a'], completed: true } | return { ok: true, passed: ['a', 'b'], open: ['a', 'b'], completed: false }
}
