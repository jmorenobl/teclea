import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mondayOf } from './calendar.ts'
import { weeklyStats } from './weekly.ts'

await test('mondayOf finds the Monday of the week', () => {
  assert.equal(mondayOf('2026-12-07'), '2026-12-07')
  assert.equal(mondayOf('2026-12-09'), '2026-12-07')
  assert.equal(mondayOf('2026-12-13'), '2026-12-07')
  assert.equal(mondayOf('2027-01-01'), '2026-12-28')
  assert.equal(mondayOf('2024-03-03'), '2024-02-26')
})

await test('weeklyStats adds up each week and computes accuracy and speed from the totals', () => {
  const weeks = weeklyStats([
    { date: '2026-12-14', seconds: 60, hits: 90, keystrokes: 100 },
    { date: '2026-12-07', seconds: 120, hits: 95, keystrokes: 100 },
    { date: '2026-12-07', seconds: 150, hits: 180, keystrokes: 200 },
    { date: '2026-12-09', seconds: 90, hits: 50, keystrokes: 60 },
  ])
  assert.deepEqual(weeks, [
    { week: '2026-12-07', accuracy: 90, wpm: 10 },
    { week: '2026-12-14', accuracy: 90, wpm: 18 },
  ])
})

await test('weeklyStats is empty without games', () => {
  assert.deepEqual(weeklyStats([]), [])
})
