import assert from 'node:assert/strict'
import { test } from 'node:test'
import { strokesFor } from '../src/game/index.ts'
import { cell } from './steps.ts'

/** A row of the table: carácter | teclas | dedos. */
type Row = readonly [char: string, keys: string, fingers: string]

/** Cuando se consulta cómo se escribe cada carácter */
function lookUp(rows: readonly Row[]) {
  return rows.map((row) => ({ row, result: strokesFor(cell(row[0])) }))
}

/** Entonces cada carácter se escribe con las teclas y los dedos de su fila */
function assertRows(results: ReturnType<typeof lookUp>): void {
  for (const { row, result } of results) {
    const [char, keys, fingers] = row
    const codes = keys.split(' ')
    const hands = fingers.split(' ')
    const expected = codes.map((code, i) => ({ code, finger: hands[i] }))
    assert.equal(codes.length, hands.length, `row ${char}: as many keys as fingers`)
    assert.ok(result.ok, `${char}: expected strokes, not a rejection`)
    assert.deepEqual(result.strokes, expected, `${char}: keys and fingers`)
  }
}

await test('TEC-001 La fila guía', () => {
  const results = lookUp([
    ['a', 'KeyA', 'I5'],
    ['s', 'KeyS', 'I4'],
    ['d', 'KeyD', 'I3'],
    ['f', 'KeyF', 'I2'],
    ['g', 'KeyG', 'I2'],
    ['h', 'KeyH', 'D2'],
    ['j', 'KeyJ', 'D2'],
    ['k', 'KeyK', 'D3'],
    ['l', 'KeyL', 'D4'],
    ['ñ', 'Semicolon', 'D5'],
    ['" "', 'Space', 'D1'],
  ])
  assertRows(results)
})

await test('TEC-002 Las filas superior e inferior', () => {
  const results = lookUp([
    ['q', 'KeyQ', 'I5'],
    ['w', 'KeyW', 'I4'],
    ['e', 'KeyE', 'I3'],
    ['r', 'KeyR', 'I2'],
    ['t', 'KeyT', 'I2'],
    ['y', 'KeyY', 'D2'],
    ['u', 'KeyU', 'D2'],
    ['i', 'KeyI', 'D3'],
    ['o', 'KeyO', 'D4'],
    ['p', 'KeyP', 'D5'],
    ['z', 'KeyZ', 'I5'],
    ['x', 'KeyX', 'I4'],
    ['c', 'KeyC', 'I3'],
    ['v', 'KeyV', 'I2'],
    ['b', 'KeyB', 'I2'],
    ['n', 'KeyN', 'D2'],
    ['m', 'KeyM', 'D2'],
    [',', 'Comma', 'D3'],
    ['.', 'Period', 'D4'],
    ['-', 'Slash', 'D5'],
    ['ç', 'Backslash', 'D5'],
  ])
  assertRows(results)
})

await test('TEC-003 Las mayúsculas, con Mayúsculas de la mano contraria', () => {
  const results = lookUp([
    ['S', 'ShiftRight KeyS', 'D5 I4'],
    ['L', 'ShiftLeft KeyL', 'I5 D4'],
    ['Ñ', 'ShiftLeft Semicolon', 'I5 D5'],
  ])
  assertRows(results)
})

await test('TEC-004 Las tildes y la diéresis, antes de la letra', () => {
  const results = lookUp([
    ['á', 'Quote KeyA', 'D5 I5'],
    ['é', 'Quote KeyE', 'D5 I3'],
    ['ú', 'Quote KeyU', 'D5 D2'],
    ['Á', 'Quote ShiftRight KeyA', 'D5 D5 I5'],
    ['ü', 'ShiftLeft Quote KeyU', 'I5 D5 D2'],
  ])
  assertRows(results)
})

await test('TEC-005 Los signos de pregunta y exclamación', () => {
  const results = lookUp([
    ['¿', 'ShiftLeft Equal', 'I5 D5'],
    ['?', 'ShiftLeft Minus', 'I5 D5'],
    ['¡', 'Equal', 'D5'],
    ['!', 'ShiftRight Digit1', 'D5 I5'],
  ])
  assertRows(results)
})

await test('TEC-006 La fila de números', () => {
  const results = lookUp([
    ['1', 'Digit1', 'I5'],
    ['2', 'Digit2', 'I4'],
    ['3', 'Digit3', 'I3'],
    ['4', 'Digit4', 'I2'],
    ['5', 'Digit5', 'I2'],
    ['6', 'Digit6', 'I2'],
    ['7', 'Digit7', 'D2'],
    ['8', 'Digit8', 'D3'],
    ['9', 'Digit9', 'D4'],
    ['0', 'Digit0', 'D5'],
    ['=', 'ShiftLeft Digit0', 'I5 D5'],
  ])
  assertRows(results)
})

await test('TEC-007 Un carácter que no está en el teclado se rechaza', () => {
  // Cuando se consulta cómo se escribe el carácter "×"
  const result = strokesFor('×')
  // Entonces se rechaza con el código "CARACTER_SIN_TECLA"
  assert.deepEqual(result, { ok: false, code: 'CARACTER_SIN_TECLA' })
})
