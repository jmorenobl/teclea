import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mergeTallies, recordPress } from './tally.ts'

await test('recordPress adds a new character with its first hit', () => {
  assert.deepEqual(recordPress([], 'a', true), [{ char: 'a', hits: 1, misses: 0 }])
})

await test('recordPress adds a miss to an existing character and keeps the others', () => {
  const tallies = [{ char: 'a', hits: 2, misses: 0 }, { char: 's', hits: 5, misses: 1 }]
  assert.deepEqual(recordPress(tallies, 's', false), [
    { char: 'a', hits: 2, misses: 0 },
    { char: 's', hits: 5, misses: 2 },
  ])
})

await test('mergeTallies adds up the tallies of the same character', () => {
  const tallies = [
    { char: 'k', hits: 3, misses: 1 },
    { char: 'ñ', hits: 2, misses: 2 },
    { char: 'k', hits: 5, misses: 3 },
  ]
  assert.deepEqual(mergeTallies(tallies), [
    { char: 'k', hits: 8, misses: 4 },
    { char: 'ñ', hits: 2, misses: 2 },
  ])
})

await test('mergeTallies of no tallies is empty', () => {
  assert.deepEqual(mergeTallies([]), [])
})
