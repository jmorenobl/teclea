// The profile a write by id matched, or why it matched none.
import { rejectWithoutSession } from './data-error.ts'
import type { Outcome, ReadCode } from './model.ts'

/** Postgres code for a value that is not a valid uuid: no profile can have that id. */
const INVALID_TEXT_REPRESENTATION = '22P02'

interface DataError {
  readonly code: string
  readonly message: string
}

/** What the Data API answers to a write filtered by a profile's id. */
type MatchedRows<Row> =
  | { readonly data: readonly Row[]; readonly error: null }
  | { readonly data: null; readonly error: DataError }

/** The first row the write matched; PERFIL_NO_ENCONTRADO when the id matches none. */
export function matchedProfile<Row>(action: string, result: MatchedRows<Row>): Outcome<Row, ReadCode> {
  if (result.error !== null) {
    if (result.error.code === INVALID_TEXT_REPRESENTATION) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
    return rejectWithoutSession(action, result.error)
  }
  const row = result.data.at(0)
  if (row === undefined) return { ok: false, code: 'PERFIL_NO_ENCONTRADO' }
  return { ok: true, value: row }
}
