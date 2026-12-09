/** A domain operation that cannot be done: carries the domain code, the UI translates it. */
export interface Rejection<Code extends string> {
  readonly ok: false
  readonly code: Code
}
