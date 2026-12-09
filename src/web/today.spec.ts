import assert from 'node:assert/strict'
import { test } from 'node:test'
import { daysBefore, localDay } from './today.ts'

void test('the local day is the one in Spain, not in UTC', () => {
  assert.equal(localDay(new Date('2026-12-09T23:30:00Z')), '2026-12-10')
  assert.equal(localDay(new Date('2026-07-09T21:59:00Z')), '2026-07-09')
})

void test('days before cross months and years', () => {
  assert.equal(daysBefore('2026-03-01', 1), '2026-02-28')
  assert.equal(daysBefore('2027-01-03', 6), '2026-12-28')
})
