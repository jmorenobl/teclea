import assert from 'node:assert/strict'
import { test } from 'node:test'
import { strokesFor } from '../game/index.ts'
import { allowedChars, levelById, LEVELS } from './levels.ts'

const IDS = ['1', '2', '3'].flatMap((world) => ['1', '2', '3', 'jefe'].map((stage) => `${world}-${stage}`))

void test('worlds 1 to 3 have their four levels, in game order', () => {
  assert.deepEqual(
    LEVELS.map((level) => level.id),
    IDS,
  )
})

void test('every word uses only the keys open so far', () => {
  for (const level of LEVELS) {
    const allowed = allowedChars(level.id)
    for (const word of level.words) {
      const outside = Array.from(word).filter((char) => !allowed.has(char))
      assert.deepEqual(outside, [], `${level.id}: "${word}"`)
    }
  }
})

void test('every level has distinct words, no blanks at the ends, and enough of them', () => {
  for (const level of LEVELS) {
    assert.equal(new Set(level.words).size, level.words.length, level.id)
    assert.ok(level.words.length >= 8, level.id)
    for (const word of level.words) assert.equal(word.trim(), word, `${level.id}: "${word}"`)
  }
})

void test('worlds 1 to 3 have no speed goal', () => {
  assert.ok(LEVELS.every((level) => level.speedTarget === null))
})

void test('a level that has no content yet is undefined, and opens no keys', () => {
  assert.equal(levelById('4-1'), undefined)
  assert.equal(allowedChars('4-1').size, 0)
  assert.equal(levelById('1-2')?.newKeys, 'hjklñ')
})

void test('every character of every level can be typed on the Spanish keyboard', () => {
  for (const level of LEVELS) {
    for (const char of allowedChars(level.id)) {
      assert.equal(strokesFor(char).ok, true, `${level.id}: "${char}"`)
    }
  }
})
