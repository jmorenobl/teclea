// Entering the demo family from the web: the server signs in as the demo adult and passes the
// backend's session cookie on to the browser, like a normal sign-in.
import { cookies } from 'next/headers'
import { backendConfigFromEnv, userClient } from '../server/backend.ts'
import { enterDemo } from '../server/index.ts'
import { sessionCookieFrom } from './session-cookie.ts'

/** Enters the demo (it is seeded again on every entry) and sets its session cookie; false if it could not. */
export async function enterDemoSession(): Promise<boolean> {
  const config = backendConfigFromEnv()
  let setCookies: string[] = []
  const keepCookies: typeof fetch = async (input, init) => {
    const answer = await fetch(input, init)
    const lines = answer.headers.getSetCookie()
    if (lines.length > 0) setCookies = lines
    return answer
  }
  const entered = await enterDemo(userClient(config, keepCookies), config).catch(() => null)
  if (entered === null || !entered.ok) return false
  const cookie = sessionCookieFrom(setCookies)
  if (cookie === null) return false
  ;(await cookies()).set(cookie.name, cookie.value, cookie.options)
  return true
}
