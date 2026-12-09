import assert from 'node:assert/strict'
import { test } from 'node:test'
import { previousDay } from './calendar.ts'

await test('previousDay steps back within a month', () => {
  assert.equal(previousDay('2026-12-09'), '2026-12-08')
})

await test('previousDay steps back across month boundaries', () => {
  assert.equal(previousDay('2026-03-01'), '2026-02-28')
  assert.equal(previousDay('2024-03-01'), '2024-02-29')
  assert.equal(previousDay('2026-05-01'), '2026-04-30')
  assert.equal(previousDay('2026-02-01'), '2026-01-31')
})

await test('previousDay steps back across a year boundary', () => {
  assert.equal(previousDay('2024-01-01'), '2023-12-31')
})
