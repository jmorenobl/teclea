import assert from 'node:assert/strict'
import { test } from 'node:test'
import { messagesFor, pick } from './messages.ts'

function keysOf(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix]
  return Object.entries(value).flatMap(([key, inner]) => keysOf(inner, prefix === '' ? key : `${prefix}.${key}`))
}

void test('English has exactly the Spanish keys', () => {
  assert.deepEqual(keysOf(messagesFor('en')).sort(), keysOf(messagesFor('es')).sort())
})

void test('picks only known codes', () => {
  const table = messagesFor('es').signIn.errors
  assert.equal(pick(table, 'INVALID_CREDENTIALS'), table.INVALID_CREDENTIALS)
  assert.equal(pick(table, 'toString'), undefined)
  assert.equal(pick(table, undefined), undefined)
})
