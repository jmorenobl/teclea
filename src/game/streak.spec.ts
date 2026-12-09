import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dayStreak } from './streak.ts'

await test('dayStreak counts consecutive days across a month boundary', () => {
  const games = [
    { date: '2026-02-27', finished: true },
    { date: '2026-02-28', finished: true },
    { date: '2026-03-01', finished: true },
  ]
  assert.equal(dayStreak(games, '2026-03-01'), 3)
})

await test('dayStreak counts consecutive days across a year boundary and a leap day', () => {
  const games = [
    { date: '2023-12-31', finished: true },
    { date: '2024-01-01', finished: true },
    { date: '2024-02-28', finished: true },
    { date: '2024-02-29', finished: true },
  ]
  assert.equal(dayStreak(games, '2024-01-01'), 2)
  assert.equal(dayStreak(games, '2024-03-01'), 2)
})

await test('dayStreak counts several games on the same day once', () => {
  const games = [
    { date: '2026-12-09', finished: true },
    { date: '2026-12-09', finished: true },
  ]
  assert.equal(dayStreak(games, '2026-12-09'), 1)
})

await test('dayStreak is zero without games', () => {
  assert.equal(dayStreak([], '2026-12-09'), 0)
})
