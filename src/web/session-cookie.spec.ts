import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sessionCookieFrom } from './session-cookie.ts'

void test('takes the local session cookie, decoded', () => {
  const cookie = sessionCookieFrom(['amplifygen3.session_token=abc%2Edef; Max-Age=604800; Path=/; HttpOnly; SameSite=Lax'])
  assert.deepEqual(cookie, {
    name: 'amplifygen3.session_token',
    value: 'abc.def',
    options: { httpOnly: true, secure: false, sameSite: 'lax', path: '/', maxAge: 604800 },
  })
})

void test('skips the stale variants a deployed backend clears first', () => {
  const cookie = sessionCookieFrom([
    '__Secure-amplifygen3.session_token=; Max-Age=0; Path=/',
    'other=1; Path=/',
    '__Host-amplifygen3.session_token=tok; Max-Age=60; Path=/; Secure; HttpOnly',
  ])
  assert.equal(cookie?.name, '__Host-amplifygen3.session_token')
  assert.equal(cookie.options.secure, true)
  assert.equal(cookie.options.maxAge, 60)
})

void test('no session cookie, no session', () => {
  assert.equal(sessionCookieFrom(['amplifygen3.session_token=; Max-Age=0', 'x=y']), null)
  assert.equal(sessionCookieFrom([]), null)
})
