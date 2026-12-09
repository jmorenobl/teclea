import assert from 'node:assert/strict'
import { test } from 'node:test'
import { computeResult, computeSpeed, updateBestStars } from './result.ts'

await test('computeSpeed: hits over five per minute, rounded down', () => {
  assert.equal(computeSpeed(104, 120), 10)
  assert.equal(computeSpeed(60, 60), 12)
  assert.equal(computeSpeed(4, 60), 0)
  assert.equal(computeSpeed(10, 0), 0)
})

await test('computeResult: accuracy is hits over keystrokes, rounded down', () => {
  const result = computeResult(48, 50)
  assert.ok(result.ok)
  assert.equal(result.accuracy, 96)
  const rounded = computeResult(2, 3)
  assert.ok(rounded.ok)
  assert.equal(rounded.accuracy, 66)
})

await test('computeResult: pass and stars thresholds', () => {
  const cases = [
    { hits: 89, passed: false, stars: 0 },
    { hits: 90, passed: true, stars: 1 },
    { hits: 93, passed: true, stars: 2 },
    { hits: 97, passed: true, stars: 3 },
  ]
  for (const { hits, passed, stars } of cases) {
    const result = computeResult(hits, 100)
    assert.ok(result.ok)
    assert.equal(result.passed, passed)
    assert.equal(result.stars, stars)
  }
})

await test('computeResult: no keystrokes is rejected', () => {
  assert.deepEqual(computeResult(0, 0), { ok: false, code: 'PARTIDA_VACIA' })
})

await test('updateBestStars: keeps the higher of best and new stars', () => {
  assert.equal(updateBestStars(3, 2), 3)
  assert.equal(updateBestStars(2, 3), 3)
  assert.equal(updateBestStars(1, 1), 1)
  assert.equal(updateBestStars(0, 0), 0)
})
