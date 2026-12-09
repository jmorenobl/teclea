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

/** The level a player is on: the last one open. */
export function levelOn(passed: readonly string[]): string {
  return openLevels(passed).at(-1) ?? '1-1'
}

/** Records a played level: a success marks it passed, a failure changes nothing. */
export function recordLevel(
  passed: readonly string[],
  level: string,
  succeeded: boolean,
): Progress | Rejection<'NIVEL_DESCONOCIDO' | 'NIVEL_CERRADO'> {
  if (!LEVELS.includes(level)) {
    return { ok: false, code: 'NIVEL_DESCONOCIDO' }
  }
  if (!openLevels(passed).includes(level)) {
    return { ok: false, code: 'NIVEL_CERRADO' }
  }
  const done = new Set(passed)
  if (succeeded) {
    done.add(level)
  }
  const nowPassed = LEVELS.filter((id) => done.has(id))
  return {
    ok: true,
    passed: nowPassed,
    open: openLevels(nowPassed),
    completed: LEVELS.every((id) => done.has(id)),
  }
}
