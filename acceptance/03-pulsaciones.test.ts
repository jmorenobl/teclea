import assert from 'node:assert/strict'
import { test } from 'node:test'
import { typeKeys } from '../src/game/index.ts'
import { presses } from './steps.ts'

interface Counts {
  readonly position: number
  readonly hits: number
  readonly keystrokes: number
}

/** Entonces la posición es "<position>", con "<hits>" aciertos en "<keystrokes>" pulsaciones */
function assertCounts(state: Counts, position: number, hits: number, keystrokes: number): void {
  assert.equal(state.position, position, 'position')
  assert.equal(state.hits, hits, 'hits')
  assert.equal(state.keystrokes, keystrokes, 'keystrokes')
}

await test('PUL-001 Un acierto avanza el texto', () => {
  // Dado el texto "sala"
  const text = 'sala'
  // Cuando pulsa la tecla "s"
  const state = typeKeys(text, presses(['s']), [])
  // Entonces la posición es "1", con "1" aciertos en "1" pulsaciones
  assertCounts(state, 1, 1, 1)
})

await test('PUL-002 Un fallo no avanza el texto, pero cuenta como pulsación', () => {
  // Dado el texto "sala"
  const text = 'sala'
  // Cuando pulsa la tecla "d"
  const state = typeKeys(text, presses(['d']), [])
  // Entonces la posición es "0", con "0" aciertos en "1" pulsaciones
  assertCounts(state, 0, 0, 1)
})

await test('PUL-003 Tras un fallo hay que escribir el carácter correcto', () => {
  // Dado el texto "sala"
  const text = 'sala'
  // Cuando pulsa estas teclas
  const state = typeKeys(text, presses(['s', 'd', 'a']), [])
  // Entonces la posición es "2", con "2" aciertos en "3" pulsaciones
  assertCounts(state, 2, 2, 3)
  // Y la partida no está terminada
  assert.equal(state.finished, false)
})

await test('PUL-004 La partida termina al escribir el último carácter', () => {
  // Dado el texto "ñaña"
  const text = 'ñaña'
  // Cuando pulsa estas teclas
  const state = typeKeys(text, presses(['ñ', 'a', 'ñ', 'a']), [])
  // Entonces la partida está terminada con "4" aciertos en "4" pulsaciones
  assert.equal(state.finished, true)
  assert.equal(state.hits, 4)
  assert.equal(state.keystrokes, 4)
})

await test('PUL-005 Las mayúsculas cuentan', () => {
  // Dado el texto "Sala"
  const text = 'Sala'
  // Cuando pulsa la tecla "s"
  const state = typeKeys(text, presses(['s']), [])
  // Entonces la posición es "0", con "0" aciertos en "1" pulsaciones
  assertCounts(state, 0, 0, 1)
})

await test('PUL-006 La tilde y la vocal son una sola pulsación correcta', () => {
  // Dado el texto "más"
  const text = 'más'
  // Cuando pulsa estas teclas
  const state = typeKeys(text, presses(['m', 'Dead', 'á']), [])
  // Entonces la posición es "2", con "2" aciertos en "2" pulsaciones
  assertCounts(state, 2, 2, 2)
})

await test('PUL-007 La vocal sin tilde donde la lleva es un fallo', () => {
  // Dado el texto "más"
  const text = 'más'
  // Cuando pulsa estas teclas
  const state = typeKeys(text, presses(['m', 'a']), [])
  // Entonces la posición es "1", con "1" aciertos en "2" pulsaciones
  assertCounts(state, 1, 1, 2)
})

await test('PUL-008 Una tilde ante una letra que no la admite es un fallo', () => {
  // Dado el texto "sala"
  const text = 'sala'
  // Cuando pulsa estas teclas
  const state = typeKeys(text, presses(['Dead', 's']), [])
  // Entonces la posición es "0", con "0" aciertos en "1" pulsaciones
  assertCounts(state, 0, 0, 1)
})

await test('PUL-009 La diéresis, con Mayúsculas, es una sola pulsación correcta', () => {
  // Dado el texto "ü"
  const text = 'ü'
  // Cuando pulsa estas teclas
  const state = typeKeys(text, presses(['Shift', 'Dead', 'ü']), [])
  // Entonces la partida está terminada con "1" aciertos en "1" pulsaciones
  assert.equal(state.finished, true)
  assert.equal(state.hits, 1)
  assert.equal(state.keystrokes, 1)
})

await test('PUL-010 Las teclas de control no cuentan', () => {
  // Dado el texto "sala"
  const text = 'sala'
  // Cuando pulsa estas teclas
  const keys = [
    'Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'Tab', 'Enter', 'Escape', 'Backspace', 'ArrowLeft', 's',
  ]
  const state = typeKeys(text, presses(keys), [])
  // Entonces la posición es "1", con "1" aciertos en "1" pulsaciones
  assertCounts(state, 1, 1, 1)
})

await test('PUL-011 Con el bloqueo de mayúsculas activo se avisa y no cuenta ni una tecla correcta', () => {
  // Dado el texto "Sala"
  const text = 'Sala'
  // Y el bloqueo de mayúsculas activo
  const capsLock = true
  // Cuando pulsa la tecla "S"
  const state = typeKeys(text, presses(['S'], capsLock), [])
  // Entonces se avisa con el código "BLOQUEO_MAYUSCULAS"
  assert.deepEqual(state.warnings, ['BLOQUEO_MAYUSCULAS'])
  // Y la posición es "0", con "0" aciertos en "0" pulsaciones
  assertCounts(state, 0, 0, 0)
})

await test('PUL-012 Una tecla muerta ante un espacio es un fallo', () => {
  // Dado el texto "s"
  const text = 's'
  // Cuando pulsa estas teclas
  const state = typeKeys(text, presses(['Dead', '" "']), [])
  // Entonces la posición es "0", con "0" aciertos en "1" pulsaciones
  assertCounts(state, 0, 0, 1)
})

await test('PUL-013 Dos tildes seguidas dejan la tilde pendiente', () => {
  // Dado el texto "más"
  const text = 'más'
  // Cuando pulsa estas teclas
  const state = typeKeys(text, presses(['m', 'Dead', 'Dead', 'á']), [])
  // Entonces la posición es "2", con "2" aciertos en "2" pulsaciones
  assertCounts(state, 2, 2, 2)
})
