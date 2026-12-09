// La sesión del adulto en la web: se lee de la cookie del backend en cada petición, en el
// servidor. La autorización la hace la base (RLS) con el JWT de esa sesión.
import { createServerAuth } from '@aws-amplifygen3/auth-js/server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { backendConfigFromEnv, sessionClient, userClient, type Backend, type BackendConfig } from '../server/backend.ts'
import { SESSION_COOKIE_NAMES, sessionCookieFrom } from './session-cookie.ts'

export interface Adult {
  readonly id: string
  readonly email: string
  readonly backend: Backend
}

function config(): BackendConfig {
  return backendConfigFromEnv()
}

/** The signed-in adult of this request, or null. */
export async function currentAdult(): Promise<Adult | null> {
  // The cookies first: they make the page dynamic, so a build without the backend's variables
  // never renders it ahead of time.
  const jar = await cookies()
  const backendConfig = config()
  const auth = createServerAuth({ baseUrl: `${backendConfig.url}/auth`, publishableKey: backendConfig.publishableKey, cookies: jar })
  const { data, error } = await auth.getSession()
  const session = data.session
  if (error !== null || session === null) return null
  return { id: session.user.id, email: session.user.email ?? '', backend: sessionClient(backendConfig, session.access_token) }
}

/** The signed-in adult, or a redirect to sign in. */
export async function requireAdult(lang: string): Promise<Adult> {
  const adult = await currentAdult()
  if (adult === null) redirect(`/${lang}/entrar`)
  return adult
}

export type AuthFailure = 'INVALID_CREDENTIALS' | 'EMAIL_NOT_VERIFIED' | 'UNAVAILABLE'

/** Signs in on the server and sets the backend's session cookie on the response. */
export async function signIn(email: string, password: string): Promise<AuthFailure | null> {
  const backendConfig = config()
  const answer = await fetch(`${backendConfig.url}/auth/sign-in/email`, {
    method: 'POST',
    headers: { apikey: backendConfig.publishableKey, 'content-type': 'application/json', origin: new URL(backendConfig.url).origin },
    body: JSON.stringify({ email, password }),
    cache: 'no-store',
  }).catch(() => null)
  if (answer === null) return 'UNAVAILABLE'
  if (!answer.ok) return failureOf(answer.status, await answer.json().catch(() => null))
  const cookie = sessionCookieFrom(answer.headers.getSetCookie())
  if (cookie === null) return 'UNAVAILABLE'
  ;(await cookies()).set(cookie.name, cookie.value, cookie.options)
  return null
}

function failureOf(status: number, body: unknown): AuthFailure {
  const code = typeof body === 'object' && body !== null && 'code' in body ? String(body.code) : ''
  if (code === 'EMAIL_NOT_VERIFIED') return 'EMAIL_NOT_VERIFIED'
  return status === 401 || status === 400 ? 'INVALID_CREDENTIALS' : 'UNAVAILABLE'
}

export type SignUpFailure = 'PASSWORD_TOO_SHORT' | 'INVALID_EMAIL' | 'UNAVAILABLE'

/** Registers an adult; the backend emails a link that comes back to `callbackURL`. */
export async function signUp(email: string, password: string, callbackURL: string): Promise<SignUpFailure | null> {
  const { error } = await userClient(config()).auth.signUp.email({ email, password, name: email.split('@')[0] ?? email, callbackURL })
  if (error === null) return null
  if (error.code === 'PASSWORD_TOO_SHORT') return 'PASSWORD_TOO_SHORT'
  if (error.code === 'INVALID_EMAIL') return 'INVALID_EMAIL'
  return 'UNAVAILABLE'
}

/** Ends the session on the backend and clears its cookie here. */
export async function signOut(): Promise<void> {
  const jar = await cookies()
  const backendConfig = config()
  const sent = SESSION_COOKIE_NAMES.flatMap((name) => {
    const value = jar.get(name)?.value
    return value === undefined ? [] : [`${name}=${encodeURIComponent(value)}`]
  })
  if (sent.length > 0) {
    await fetch(`${backendConfig.url}/auth/sign-out`, {
      method: 'POST',
      headers: { apikey: backendConfig.publishableKey, cookie: sent.join('; '), origin: new URL(backendConfig.url).origin },
      cache: 'no-store',
    }).catch(() => null)
  }
  for (const name of SESSION_COOKIE_NAMES) jar.delete(name)
}
