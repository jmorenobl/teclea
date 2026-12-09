import assert from 'node:assert/strict'
import { test } from 'node:test'
import { openLevels } from './progress.ts'

await test('openLevels opens only the first level at the start', () => {
  assert.deepEqual(openLevels([]), ['1-1'])
})

await test('openLevels opens the level after each passed one', () => {
  assert.deepEqual(openLevels(['1-1', '1-2']), ['1-1', '1-2', '1-3'])
})

await test('openLevels opens the boss after the three levels and the next world after the boss', () => {
  assert.deepEqual(openLevels(['1-1', '1-2', '1-3', '1-jefe']), ['1-1', '1-2', '1-3', '1-jefe', '2-1'])
})
