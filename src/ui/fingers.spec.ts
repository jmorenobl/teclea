import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FINGERS, nextStrokes } from './fingers.ts'
import { ROWS } from './keyboard-layout.ts'

void test('the keys drawn get the fingers of the feature 04 tables', () => {
  const expected: Record<string, string> = {
    KeyA: 'I5', KeyF: 'I2', KeyJ: 'D2', Semicolon: 'D5', Space: 'D1', Slash: 'D5', Backslash: 'D5',
    Quote: 'D5', Equal: 'D5', Minus: 'D5', Digit1: 'I5', Digit0: 'D5', ShiftLeft: 'I5', ShiftRight: 'D5',
  }
  for (const [code, finger] of Object.entries(expected)) assert.equal(FINGERS.get(code), finger, code)
})

void test('every key with a finger is drawn on the keyboard', () => {
  const drawn = new Set(ROWS.flat().map((cap) => cap.code))
  for (const code of FINGERS.keys()) assert.ok(drawn.has(code), code)
})

void test('the next character marks all its keys, the accent first', () => {
  assert.deepEqual([...nextStrokes('á').codes], ['Quote', 'KeyA'])
  assert.deepEqual([...nextStrokes('S').fingers], ['D5', 'I4'])
  assert.equal(nextStrokes(undefined).codes.size, 0)
})
