// Errors the Data API answers, and the domain code each one means for a use case.
import type { Rejection } from '../game/rejection.ts'

interface DataError {
  readonly code: string
  readonly message: string
}

/** Without a session the client is anon, which has no grant on the family's tables. */
function isWithoutSession(error: DataError): boolean {
  return error.code === '42501'
}

/**
 * Answers SIN_SESION when the error comes from a client without a session; any other
 * error is one no domain code describes (the backend failed, not the request), so it throws.
 */
export function rejectWithoutSession(action: string, error: DataError): Rejection<'SIN_SESION'> {
  if (isWithoutSession(error)) return { ok: false, code: 'SIN_SESION' }
  throw new Error(`${action}: ${error.code} ${error.message}`)
}
