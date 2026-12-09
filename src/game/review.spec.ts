import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pickWords, weakKeys } from './review.ts'

function sequence(values: readonly number[]): () => number {
  let index = 0
  return () => {
    const value = values[index % values.length] ?? 0
    index++
    return value
  }
}

const hasN = (word: string): boolean => word.includes('ñ')

await test('pickWords gives half of the words a weak key, rounded down', () => {
  const words = ['sala', 'daña', 'gala', 'ñaña']
  const picked = pickWords(words, ['ñ'], 7, sequence([0.1, 0.6, 0.9, 0.3]))
  assert.equal(picked.length, 7)
  assert.equal(picked.filter(hasN).length, 3)
  assert.ok(picked.every((word) => words.includes(word)))
})

await test('pickWords fills with the other kind when one is missing', () => {
  assert.equal(pickWords(['sala', 'gala'], ['ñ'], 4, sequence([0.5])).filter(hasN).length, 0)
  assert.equal(pickWords(['daña', 'ñaña'], ['ñ'], 4, sequence([0.5])).filter(hasN).length, 4)
  assert.deepEqual(pickWords([], ['ñ'], 3, sequence([0.5])), [])
})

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
