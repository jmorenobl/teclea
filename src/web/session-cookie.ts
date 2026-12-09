export interface SessionCookie {
  readonly name: string
  readonly value: string
  readonly options: {
    readonly httpOnly: true
    readonly secure: boolean
    readonly sameSite: 'lax'
    readonly path: '/'
    readonly maxAge?: number
  }
}

const SESSION_SUFFIX = 'amplifygen3.session_token'

/**
 * The backend's session cookie among the Set-Cookie lines of its sign-in answer: the one with
 * a value (a deployed backend first clears stale variants), its value decoded (Next encodes it
 * again), HTTP-only and Secure for a __Host- or __Secure- name.
 */
export function sessionCookieFrom(setCookieLines: readonly string[]): SessionCookie | null {
  for (const line of setCookieLines) {
    const [pair = '', ...attributes] = line.split(';')
    const equals = pair.indexOf('=')
    if (equals < 0) continue
    const name = pair.slice(0, equals).trim()
    const value = pair.slice(equals + 1).trim()
    if (!name.endsWith(SESSION_SUFFIX) || value === '') continue
    const maxAge = Number(attributes.find((a) => a.trim().toLowerCase().startsWith('max-age='))?.split('=')[1])
    return {
      name,
      value: decodeURIComponent(value),
      options: { httpOnly: true, secure: name.startsWith('__'), sameSite: 'lax', path: '/', ...(maxAge > 0 ? { maxAge } : {}) },
    }
  }
  return null
}

/** Names the backend may use for its session cookie, to clear them all on sign-out. */
export const SESSION_COOKIE_NAMES = [SESSION_SUFFIX, `__Host-${SESSION_SUFFIX}`, `__Secure-${SESSION_SUFFIX}`] as const
