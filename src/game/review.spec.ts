import assert from 'node:assert/strict'
import { test } from 'node:test'
import { weakKeys } from './review.ts'

await test('weakKeys needs at least ten attempts and accuracy below 90 %', () => {
  const tallies = [
    { char: 's', hits: 9, misses: 1 },
    { char: 'g', hits: 3, misses: 6 },
    { char: 'd', hits: 8, misses: 2 },
  ]
  assert.deepEqual(weakKeys(tallies), ['d'])
})

await test('weakKeys keeps the three worst, worst first', () => {
  const tallies = [
    { char: 'a', hits: 8, misses: 2 },
    { char: 'b', hits: 5, misses: 5 },
    { char: 'c', hits: 6, misses: 4 },
    { char: 'e', hits: 7, misses: 3 },
  ]
  assert.deepEqual(weakKeys(tallies), ['b', 'c', 'e'])
})
