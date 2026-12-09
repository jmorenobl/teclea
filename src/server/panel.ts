// The adult's panel of a profile: practice, accuracy and speed, hard keys and current level.
import type { Backend } from './backend.ts'
import type { DayMinutes, DayRange, Outcome, ReadCode, WeekStats } from './model.ts'

/** Minutes played each day of the range (seconds added up, rounded down), days without games too. */
export function practiceMinutes(_backend: Backend, _profileId: string, _days: DayRange): Promise<Outcome<readonly DayMinutes[], ReadCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: [{ date: 'a', minutes: 1 }] }) | return Promise.resolve({ ok: false, code: 'PERFIL_NO_ENCONTRADO' })
}

/** Accuracy and speed of each week played, Monday to Sunday, oldest first. */
export function weeklyProgress(_backend: Backend, _profileId: string): Promise<Outcome<readonly WeekStats[], ReadCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: [{ week: 'a', accuracy: 1, wpm: 1 }] }) | return Promise.resolve({ ok: false, code: 'PERFIL_NO_ENCONTRADO' })
}

/** The keys the profile finds hardest: its weak keys, worst first. */
export function hardestKeys(_backend: Backend, _profileId: string): Promise<Outcome<readonly string[], ReadCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: ['a'] }) | return Promise.resolve({ ok: false, code: 'PERFIL_NO_ENCONTRADO' })
}

/** The level the profile is on: the last one open. */
export function currentLevel(_backend: Backend, _profileId: string): Promise<Outcome<string, ReadCode>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: 'a' }) | return Promise.resolve({ ok: false, code: 'PERFIL_NO_ENCONTRADO' })
}
