import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canStartGame } from '../src/game/index.ts'

/** Y estas partidas con su duración: fecha | segundos */
function games(rows: readonly (readonly [date: string, seconds: number])[]): { date: string; seconds: number }[] {
  return rows.map(([date, seconds]) => ({ date, seconds }))
}

await test('SES-001 Sin límite siempre se puede empezar', () => {
  // Dado que no hay límite diario
  const limitMinutes = null
  // Y estas partidas con su duración
  const played = games([['2026-12-09', 5400]])
  // Cuando quiere empezar una partida el "2026-12-09"
  const decision = canStartGame(limitMinutes, played, '2026-12-09')
  // Entonces puede empezarla
  assert.deepEqual(decision, { ok: true })
})

await test('SES-002 Por debajo del límite se puede empezar', () => {
  // Dado un límite diario de "15" minutos
  const limitMinutes = 15
  // Y estas partidas con su duración
  const played = games([['2026-12-09', 899]])
  // Cuando quiere empezar una partida el "2026-12-09"
  const decision = canStartGame(limitMinutes, played, '2026-12-09')
  // Entonces puede empezarla
  assert.deepEqual(decision, { ok: true })
})

await test('SES-003 Al llegar al límite, el juego se despide', () => {
  // Dado un límite diario de "15" minutos
  const limitMinutes = 15
  // Y estas partidas con su duración
  const played = games([
    ['2026-12-09', 600],
    ['2026-12-09', 300],
  ])
  // Cuando quiere empezar una partida el "2026-12-09"
  const decision = canStartGame(limitMinutes, played, '2026-12-09')
  // Entonces no puede empezarla, con el código "LIMITE_DIARIO"
  assert.deepEqual(decision, { ok: false, code: 'LIMITE_DIARIO' })
})

await test('SES-004 Lo jugado ayer no cuenta para hoy', () => {
  // Dado un límite diario de "15" minutos
  const limitMinutes = 15
  // Y estas partidas con su duración
  const played = games([
    ['2026-12-08', 1800],
    ['2026-12-09', 300],
  ])
  // Cuando quiere empezar una partida el "2026-12-09"
  const decision = canStartGame(limitMinutes, played, '2026-12-09')
  // Entonces puede empezarla
  assert.deepEqual(decision, { ok: true })
})
