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

await test('an accented vowel presses the dead key first', () => {
  assert.deepEqual(strokesFor('ó'), {
    ok: true,
    strokes: [
      { code: 'Quote', finger: 'D5' },
      { code: 'KeyO', finger: 'D4' },
    ],
  })
  assert.deepEqual(strokesFor('Ü'), {
    ok: true,
    strokes: [
      { code: 'ShiftLeft', finger: 'I5' },
      { code: 'Quote', finger: 'D5' },
      { code: 'ShiftLeft', finger: 'I5' },
      { code: 'KeyU', finger: 'D2' },
    ],
  })
})

await test('only vowels take an accent', () => {
  assert.deepEqual(strokesFor('ś'), { ok: false, code: 'CARACTER_SIN_TECLA' })
  assert.deepEqual(strokesFor('à'), { ok: false, code: 'CARACTER_SIN_TECLA' })
})

await test('a shifted symbol uses the Shift of the other hand first', () => {
  assert.deepEqual(strokesFor('?'), {
    ok: true,
    strokes: [
      { code: 'ShiftLeft', finger: 'I5' },
      { code: 'Minus', finger: 'D5' },
    ],
  })
  assert.deepEqual(strokesFor('!'), {
    ok: true,
    strokes: [
      { code: 'ShiftRight', finger: 'D5' },
      { code: 'Digit1', finger: 'I5' },
    ],
  })
})

await test('the opening exclamation mark is a single stroke', () => {
  assert.deepEqual(strokesFor('¡'), { ok: true, strokes: [{ code: 'Equal', finger: 'D5' }] })
})

await test('digits are single strokes on the number row', () => {
  assert.deepEqual(strokesFor('6'), { ok: true, strokes: [{ code: 'Digit6', finger: 'I2' }] })
  assert.deepEqual(strokesFor('7'), { ok: true, strokes: [{ code: 'Digit7', finger: 'D2' }] })
})

await test('the equals sign is Shift and the zero key', () => {
  assert.deepEqual(strokesFor('='), {
    ok: true,
    strokes: [
      { code: 'ShiftLeft', finger: 'I5' },
      { code: 'Digit0', finger: 'D5' },
    ],
  })
})

await test('a character without a key is rejected', () => {
  assert.deepEqual(strokesFor('×'), { ok: false, code: 'CARACTER_SIN_TECLA' })
})
