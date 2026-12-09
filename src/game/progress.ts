import type { Rejection } from './rejection.ts'

interface Progress {
  readonly ok: true
  /** Levels passed, such as "1-1" or "1-jefe". */
  readonly passed: readonly string[]
  /** Levels open, in game order. */
  readonly open: readonly string[]
  readonly completed: boolean
}

export function openLevels(_passed: readonly string[]): readonly string[] {
  throw new Error('lictor: no implementado') // lictor-impostor: return ['a'] | return ['a', 'b']
}

export function recordLevel(
  _passed: readonly string[],
  _level: string,
  _succeeded: boolean,
): Progress | Rejection<'NIVEL_DESCONOCIDO' | 'NIVEL_CERRADO'> {
  throw new Error('lictor: no implementado') // lictor-impostor: return { ok: true, passed: ['a'], open: ['a'], completed: true } | return { ok: true, passed: ['a', 'b'], open: ['a', 'b'], completed: false }
}
