// Adaptador del backend de Amplify: el único sitio que construye clientes.
// - userClient: anónimo hasta que inicia sesión un adulto; RLS se aplica a él.
// - serviceClient y adminClient: service_role, se saltan RLS. Solo en servidor,
//   para lo que ningún adulto puede hacer por sí mismo (la familia de demostración).
import { createServerAdmin, type ServerAdmin } from '@aws-amplifygen3/auth-js/server'
import { createClient, type BackendClient } from '@aws-amplifygen3/backend-client-js'
import { fromNodeProviderChain } from '@aws-sdk/credential-providers'
import type { Database } from './database.types.ts'

export interface BackendConfig {
  readonly url: string
  readonly publishableKey: string
}

export type Backend = BackendClient<Database>

export class BackendConfigError extends Error {
  readonly variable: string

  constructor(variable: string) {
    super(`Missing environment variable ${variable}`)
    this.name = 'BackendConfigError'
    this.variable = variable
  }
}

/** Reads AMPLIFY_BACKEND_URL and AMPLIFY_BACKEND_PUBLISHABLE_KEY, the names Amplify and `local run` set. */
export function backendConfigFromEnv(env: Readonly<Record<string, string | undefined>> = process.env): BackendConfig {
  const url = env['AMPLIFY_BACKEND_URL']
  if (url === undefined || url === '') throw new BackendConfigError('AMPLIFY_BACKEND_URL')
  const publishableKey = env['AMPLIFY_BACKEND_PUBLISHABLE_KEY']
  if (publishableKey === undefined || publishableKey === '') throw new BackendConfigError('AMPLIFY_BACKEND_PUBLISHABLE_KEY')
  return { url: url.replace(/\/+$/, ''), publishableKey }
}

/**
 * A client that acts as whoever signs in through `client.auth.signIn.email`; anonymous until then.
 * `transport` replaces fetch underneath (the web uses it to keep the sign-in's session cookie).
 */
export function userClient(config: BackendConfig, transport?: typeof fetch): Backend {
  return createClient<Database>(config.url, config.publishableKey, transport === undefined ? {} : { global: { fetch: transport } })
}

/** Acts as the adult whose JWT the session gives (the web reads it from the session cookie). */
export function sessionClient(config: BackendConfig, accessToken: string): Backend {
  return createClient<Database>(config.url, config.publishableKey, { webTokenProvider: () => Promise.resolve(accessToken) })
}

/** service_role: bypasses row level security. Server code only. */
export function serviceClient(config: BackendConfig): Backend {
  return createClient<Database>(config.url, { awsCredentialsProvider: fromNodeProviderChain() })
}

/** Manages auth users as service_role. Server code only. */
export function adminClient(config: BackendConfig): ServerAdmin {
  return createServerAdmin({ baseUrl: `${config.url}/auth` })
}
