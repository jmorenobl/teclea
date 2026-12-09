import { execFileSync } from 'node:child_process'

/** True when the smoke runs against the local stack (not a deployed URL). */
export const isLocal = process.env['E2E_BASE_URL'] === undefined

function mailUi(): string {
  return execFileSync('aws', ['amplifygen3', 'local', 'status', '--output', 'text', '--query', 'data.mail.ui'], {
    encoding: 'utf8',
    env: { ...process.env, AWS_AMPLIFY_TELEMETRY: '0' },
  }).trim()
}

interface MailpitSearch {
  messages: { ID: string }[]
}

/** The first link in the oldest email to `email` caught by the local stack's Mailpit (the sign-up one). */
export async function linkInFirstEmailTo(email: string, timeoutMs = 20_000): Promise<string> {
  const ui = mailUi()
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const search = (await (await fetch(`${ui}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`)).json()) as MailpitSearch
    const id = search.messages.at(-1)?.ID
    if (id !== undefined) {
      const message = (await (await fetch(`${ui}/api/v1/message/${id}`)).json()) as { Text: string }
      const link = /https?:\/\/\S+/.exec(message.Text)?.[0]
      if (link !== undefined) return link
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  throw new Error(`No email to ${email} within ${String(timeoutMs)} ms`)
}

export function uniqueEmail(name: string): string {
  return `${name}-${crypto.randomUUID()}@teclea.test`
}
