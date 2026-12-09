import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canStartGame } from './session.ts'

await test('without a daily limit a game can always start', () => {
  assert.deepEqual(canStartGame(null, [{ date: '2026-12-09', seconds: 5400 }], '2026-12-09'), { ok: true })
})

await test('below the limit a game can start', () => {
  assert.deepEqual(canStartGame(15, [{ date: '2026-12-09', seconds: 899 }], '2026-12-09'), { ok: true })
})

await test('reaching the limit rejects with LIMITE_DIARIO', () => {
  const games = [
    { date: '2026-12-09', seconds: 600 },
    { date: '2026-12-09', seconds: 300 },
  ]
  assert.deepEqual(canStartGame(15, games, '2026-12-09'), { ok: false, code: 'LIMITE_DIARIO' })
})

await test('games from other days do not count', () => {
  const games = [
    { date: '2026-12-08', seconds: 1800 },
    { date: '2026-12-09', seconds: 300 },
  ]
  assert.deepEqual(canStartGame(15, games, '2026-12-09'), { ok: true })
})
