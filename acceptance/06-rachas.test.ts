import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dayStreak, typeKeys } from '../src/game/index.ts'
import { presses, yes } from './steps.ts'

/** Cuando escribe bien los primeros "<count>" caracteres */
function firstChars(text: string, count: number): string[] {
  return Array.from(text).slice(0, count)
}

await test('RAC-001 Cada acierto alarga la racha', () => {
  // Dado el texto "falda sala hada"
  const text = 'falda sala hada'
  // Cuando escribe bien los primeros "9" caracteres
  const state = typeKeys(text, presses(firstChars(text, 9)), [])
  // Entonces la racha es "9" y no va en turbo
  assert.equal(state.streak, 9)
  assert.equal(state.turbo, false)
})

await test('RAC-002 Con diez aciertos seguidos va en turbo', () => {
  // Dado el texto "falda sala hada"
  const text = 'falda sala hada'
  // Cuando escribe bien los primeros "10" caracteres
  const state = typeKeys(text, presses(firstChars(text, 10)), [])
  // Entonces la racha es "10" y va en turbo
  assert.equal(state.streak, 10)
  assert.equal(state.turbo, true)
})

await test('RAC-003 Un fallo corta la racha y quita el turbo', () => {
  // Dado el texto "falda sala hada"
  const text = 'falda sala hada'
  // Cuando escribe bien los primeros "10" caracteres
  const keys = firstChars(text, 10)
  // Y después pulsa la tecla "x" (typeKeys replays every press of the game)
  const state = typeKeys(text, presses([...keys, 'x']), [])
  // Entonces la racha es "0" y no va en turbo
  assert.equal(state.streak, 0)
  assert.equal(state.turbo, false)
})

await test('RAC-004 Las teclas que no cuentan no cortan la racha', () => {
  // Dado el texto "falda sala hada"
  const text = 'falda sala hada'
  // Cuando escribe bien los primeros "10" caracteres
  const keys = firstChars(text, 10)
  // Y después pulsa la tecla "Shift" (typeKeys replays every press of the game)
  const state = typeKeys(text, presses([...keys, 'Shift']), [])
  // Entonces la racha es "10" y va en turbo
  assert.equal(state.streak, 10)
  assert.equal(state.turbo, true)
})

/** Dadas estas partidas: fecha | terminada */
function games(rows: readonly (readonly [date: string, finished: 'sí' | 'no'])[]): { date: string; finished: boolean }[] {
  return rows.map(([date, finished]) => ({ date, finished: yes(finished) }))
}

await test('RAC-005 Días seguidos con una partida terminada', () => {
  // Dadas estas partidas
  const played = games([
    ['2026-12-07', 'sí'],
    ['2026-12-08', 'sí'],
    ['2026-12-09', 'sí'],
  ])
  // Cuando se consulta la racha de días el "2026-12-09"
  const streak = dayStreak(played, '2026-12-09')
  // Entonces la racha de días es "3"
  assert.equal(streak, 3)
})

await test('RAC-006 Un día sin partida corta la racha', () => {
  // Dadas estas partidas
  const played = games([
    ['2026-12-05', 'sí'],
    ['2026-12-06', 'sí'],
    ['2026-12-08', 'sí'],
    ['2026-12-09', 'sí'],
  ])
  // Cuando se consulta la racha de días el "2026-12-09"
  const streak = dayStreak(played, '2026-12-09')
  // Entonces la racha de días es "2"
  assert.equal(streak, 2)
})

await test('RAC-007 Si hoy aún no hay partida, la racha llega hasta ayer', () => {
  // Dadas estas partidas
  const played = games([
    ['2026-12-07', 'sí'],
    ['2026-12-08', 'sí'],
  ])
  // Cuando se consulta la racha de días el "2026-12-09"
  const streak = dayStreak(played, '2026-12-09')
  // Entonces la racha de días es "2"
  assert.equal(streak, 2)
})

await test('RAC-008 Un día entero sin partida deja la racha en cero', () => {
  // Dadas estas partidas
  const played = games([
    ['2026-12-07', 'sí'],
    ['2026-12-08', 'sí'],
  ])
  // Cuando se consulta la racha de días el "2026-12-10"
  const streak = dayStreak(played, '2026-12-10')
  // Entonces la racha de días es "0"
  assert.equal(streak, 0)
})

await test('RAC-009 Una partida sin terminar no cuenta para la racha de días', () => {
  // Dadas estas partidas
  const played = games([
    ['2026-12-07', 'sí'],
    ['2026-12-08', 'no'],
    ['2026-12-09', 'sí'],
  ])
  // Cuando se consulta la racha de días el "2026-12-09"
  const streak = dayStreak(played, '2026-12-09')
  // Entonces la racha de días es "1"
  assert.equal(streak, 1)
})
