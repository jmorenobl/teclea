import assert from 'node:assert/strict'
import { test } from 'node:test'
import { levelOn, openLevels, recordLevel } from './progress.ts'

await test('levelOn is the first level at the start and the last open one later', () => {
  assert.equal(levelOn([]), '1-1')
  assert.equal(levelOn(['1-1', '1-2', '1-3']), '1-jefe')})

await test('recordLevel opens the next level after a success', () => {
  const progress = recordLevel(['1-1'], '1-2', true)
  assert.ok(progress.ok)
  assert.deepEqual(progress.passed, ['1-1', '1-2'])
  assert.deepEqual(progress.open, ['1-1', '1-2', '1-3'])
  assert.equal(progress.completed, false)
})

await test('recordLevel keeps progress after a failure', () => {
  const progress = recordLevel(['1-1'], '1-2', false)
  assert.ok(progress.ok)
  assert.deepEqual(progress.open, ['1-1', '1-2'])
})

await test('recordLevel rejects unknown and closed levels', () => {
  assert.deepEqual(recordLevel(['1-1'], '7-1', true), { ok: false, code: 'NIVEL_DESCONOCIDO' })
  assert.deepEqual(recordLevel(['1-1'], '1-3', true), { ok: false, code: 'NIVEL_CERRADO' })
})

await test('openLevels opens only the first level at the start', () => {
  assert.deepEqual(openLevels([]), ['1-1'])
})

await test('openLevels opens the level after each passed one', () => {
  assert.deepEqual(openLevels(['1-1', '1-2']), ['1-1', '1-2', '1-3'])
})

await test('openLevels opens the boss after the three levels and the next world after the boss', () => {
  assert.deepEqual(openLevels(['1-1', '1-2', '1-3', '1-jefe']), ['1-1', '1-2', '1-3', '1-jefe', '2-1'])
})
