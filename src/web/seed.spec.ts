import assert from 'node:assert/strict'
import { test } from 'node:test'
import { seededRandom } from './seed.ts'

const draw = (key: string) => Array.from({ length: 5 }, seededRandom(key))

void test('the same key gives the same numbers, in [0, 1)', () => {
  assert.deepEqual(draw('perfil:1-1:3'), draw('perfil:1-1:3'))
  for (const n of draw('perfil:1-1:3')) assert.ok(n >= 0 && n < 1)
})

void test('another key gives other numbers', () => {
  assert.notDeepEqual(draw('perfil:1-1:3'), draw('perfil:1-1:4'))
})
