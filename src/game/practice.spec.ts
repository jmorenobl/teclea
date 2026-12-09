import assert from 'node:assert/strict'
import { test } from 'node:test'
import { daysBetween } from './calendar.ts'
import { dailyMinutes } from './practice.ts'

await test('daysBetween lists every day of the range, across month and year boundaries', () => {
  assert.deepEqual(daysBetween('2026-12-30', '2027-01-02'), ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'])
  assert.deepEqual(daysBetween('2024-02-28', '2024-03-01'), ['2024-02-28', '2024-02-29', '2024-03-01'])
  assert.deepEqual(daysBetween('2026-12-09', '2026-12-08'), [])
})

await test('dailyMinutes adds the seconds of each day and rounds down, days without games too', () => {
  const games = [
    { date: '2026-12-07', seconds: 120 },
    { date: '2026-12-07', seconds: 150 },
    { date: '2026-12-09', seconds: 90 },
    { date: '2026-12-10', seconds: 600 },
  ]
  assert.deepEqual(dailyMinutes(games, '2026-12-07', '2026-12-09'), [
    { date: '2026-12-07', minutes: 4 },
    { date: '2026-12-08', minutes: 0 },
    { date: '2026-12-09', minutes: 1 },
  ])
})
