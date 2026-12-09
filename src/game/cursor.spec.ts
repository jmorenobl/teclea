import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pressKey, START_CURSOR } from './cursor.ts'

await test('pressKey keeps a dead key pending without counting a keystroke', () => {
  const cursor = pressKey('más', START_CURSOR, { key: 'Dead', capsLock: false })
  assert.equal(cursor.pendingDead, true)
  assert.equal(cursor.keystrokes, 0)
})

await test('pressKey advances over the accented vowel a dead key composes', () => {
  const dead = pressKey('ás', START_CURSOR, { key: 'Dead', capsLock: false })
  const cursor = pressKey('ás', dead, { key: 'á', capsLock: false })
  assert.equal(cursor.offset, 1)
  assert.equal(cursor.hits, 1)
  assert.equal(cursor.pendingDead, false)
})

await test('pressKey ignores a modifier key and keeps a pending dead key', () => {
  const dead = pressKey('ü', START_CURSOR, { key: 'Dead', capsLock: false })
  const cursor = pressKey('ü', dead, { key: 'Shift', capsLock: false })
  assert.deepEqual(cursor, dead)
})

await test('pressKey ignores named control keys but counts a capital letter', () => {
  for (const key of ['Tab', 'Enter', 'Escape', 'Backspace', 'ArrowLeft', 'F5']) {
    assert.deepEqual(pressKey('S', START_CURSOR, { key, capsLock: false }), START_CURSOR)
  }
  assert.equal(pressKey('S', START_CURSOR, { key: 'S', capsLock: false }).hits, 1)
})

await test('pressKey ignores a key pressed with caps lock on and flags the warning', () => {
  const cursor = pressKey('S', START_CURSOR, { key: 'S', capsLock: true })
  assert.deepEqual(cursor, { ...START_CURSOR, capsLockWarned: true })
})
