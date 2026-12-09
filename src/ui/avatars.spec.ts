import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validateProfile } from '../game/profile.ts'
import { avatarEmoji, AVATARS } from './avatars.ts'

void test('every avatar shown is one the core accepts', () => {
  for (const [id] of AVATARS) assert.equal(validateProfile('Ana', id, '2026-12').ok, true, id)
})

void test('an unknown avatar gets a neutral face', () => {
  assert.equal(avatarEmoji('zorro'), '🦊')
  assert.equal(avatarEmoji('foto'), '🙂')
})
