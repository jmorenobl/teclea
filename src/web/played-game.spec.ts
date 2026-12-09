import assert from 'node:assert/strict'
import { test } from 'node:test'
import { playedGameFrom } from './played-game.ts'

const good = { hits: 9, keystrokes: 10, seconds: 61.4, tallies: [{ char: 's', hits: 4, misses: 1 }], passed: true }

void test('a well-formed game is kept, with whole seconds and only its fields', () => {
  assert.deepEqual(playedGameFrom(good), { hits: 9, keystrokes: 10, seconds: 61, tallies: [{ char: 's', hits: 4, misses: 1 }] })
})

void test('a game that cannot be is refused', () => {
  for (const bad of [
    null,
    'x',
    { ...good, hits: 11 },
    { ...good, hits: -1 },
    { ...good, keystrokes: 1.5 },
    { ...good, seconds: Number.NaN },
    { ...good, tallies: 'a' },
    { ...good, tallies: [{ char: 'ab', hits: 1, misses: 0 }] },
    { ...good, tallies: [{ char: 's', hits: '1', misses: 0 }] },
  ]) {
    assert.equal(playedGameFrom(bad), null, JSON.stringify(bad))
  }
})
