import assert from 'node:assert/strict'
import { test } from 'node:test'
import { strokesFor } from './keyboard.ts'

await test('a home row letter is a single stroke', () => {
  assert.deepEqual(strokesFor('ñ'), { ok: true, strokes: [{ code: 'Semicolon', finger: 'D5' }] })
})

await test('top and bottom row characters are single strokes', () => {
  assert.deepEqual(strokesFor('q'), { ok: true, strokes: [{ code: 'KeyQ', finger: 'I5' }] })
  assert.deepEqual(strokesFor('ç'), { ok: true, strokes: [{ code: 'Backslash', finger: 'D5' }] })
})

await test('the space bar is pressed with the right thumb', () => {
  assert.deepEqual(strokesFor(' '), { ok: true, strokes: [{ code: 'Space', finger: 'D1' }] })
})

await test('a capital letter uses the Shift of the other hand first', () => {
  assert.deepEqual(strokesFor('Q'), {
    ok: true,
    strokes: [
      { code: 'ShiftRight', finger: 'D5' },
      { code: 'KeyQ', finger: 'I5' },
    ],
  })
  assert.deepEqual(strokesFor('Ñ'), {
    ok: true,
    strokes: [
      { code: 'ShiftLeft', finger: 'I5' },
      { code: 'Semicolon', finger: 'D5' },
    ],
  })
})

await test('a character without a key is rejected', () => {
  assert.deepEqual(strokesFor('×'), { ok: false, code: 'CARACTER_SIN_TECLA' })
})
