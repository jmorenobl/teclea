import assert from 'node:assert/strict'
import { test } from 'node:test'
import { typeKeys } from './typing.ts'

function keys(list: readonly string[]): { key: string, capsLock: boolean }[] {
  return list.map((key) => ({ key, capsLock: false }))
}

await test('typeKeys counts a dead key and its accented vowel as one correct keystroke', () => {
  const state = typeKeys('más', keys(['m', 'Dead', 'á']), [])
  assert.equal(state.position, 2)
  assert.equal(state.hits, 2)
  assert.equal(state.keystrokes, 2)
})

await test('typeKeys treats a dead key before a plain letter as a miss', () => {
  const state = typeKeys('sala', keys(['Dead', 's']), [])
  assert.equal(state.position, 0)
  assert.equal(state.hits, 0)
  assert.equal(state.keystrokes, 1)
})
