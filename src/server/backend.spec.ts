import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BackendConfigError, adminClient, backendConfigFromEnv, serviceClient, sessionClient, userClient } from './backend.ts'

const env = { AMPLIFY_BACKEND_URL: 'http://localhost:3001/', AMPLIFY_BACKEND_PUBLISHABLE_KEY: 'hpk_v1.local' }

void test('reads the backend URL, without a trailing slash, and the publishable key', () => {
  assert.deepEqual(backendConfigFromEnv(env), { url: 'http://localhost:3001', publishableKey: 'hpk_v1.local' })
})

void test('names the missing variable', () => {
  assert.throws(() => backendConfigFromEnv({ AMPLIFY_BACKEND_URL: 'http://localhost:3001' }), (error: unknown) => {
    return error instanceof BackendConfigError && error.variable === 'AMPLIFY_BACKEND_PUBLISHABLE_KEY'
  })
  assert.throws(() => backendConfigFromEnv({}), (error: unknown) => {
    return error instanceof BackendConfigError && error.variable === 'AMPLIFY_BACKEND_URL'
  })
})

void test('builds the clients without calling the backend', () => {
  const config = backendConfigFromEnv(env)
  assert.equal(typeof userClient(config).from, 'function')
  assert.equal(typeof serviceClient(config).from, 'function')
  assert.equal(typeof sessionClient(config, 'jwt').from, 'function')
  assert.equal(typeof adminClient(config).createUser, 'function')
})
