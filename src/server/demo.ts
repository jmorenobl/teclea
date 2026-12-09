// The demo family, for the contest jury: a fixed auth user with a seeded profile.
import type { Backend, BackendConfig } from './backend.ts'
import type { Outcome } from './model.ts'

/** Signs the given client, with no session, in as the demo family's adult and answers it. */
export function enterDemo(_backend: Backend, _config: BackendConfig): Promise<Outcome<Backend, 'SIN_SESION'>> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve({ ok: true, value: _backend }) | return Promise.resolve({ ok: false, code: 'SIN_SESION' })
}

/** Leaves the demo family as it was seeded: deletes what was played in it and seeds it again. */
export function restoreDemo(_config: BackendConfig): Promise<void> {
  throw new Error('lictor: no implementado') // lictor-impostor: return Promise.resolve()
}
