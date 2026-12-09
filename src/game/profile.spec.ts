import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validateProfile } from './profile.ts'

void test('accepts a profile with consent, trimming the alias', () => {
  assert.deepEqual(validateProfile('  Lucía  ', 'zorro', '2026-12'), {
    ok: true,
    value: { alias: 'Lucía', avatar: 'zorro', consentVersion: '2026-12' },
  })
})

void test('rejects a profile without consent', () => {
  assert.deepEqual(validateProfile('Lucía', 'zorro', null), { ok: false, code: 'SIN_CONSENTIMIENTO' })
})

void test('rejects an empty alias, also when it is only spaces', () => {
  assert.deepEqual(validateProfile('', 'zorro', '2026-12'), { ok: false, code: 'ALIAS_VACIO' })
  assert.deepEqual(validateProfile('   ', 'zorro', '2026-12'), { ok: false, code: 'ALIAS_VACIO' })
})

void test('takes an alias of up to 20 characters', () => {
  assert.equal(validateProfile('Abcdefghijklmnopqrst', 'zorro', '2026-12').ok, true)
  assert.deepEqual(validateProfile('Abcdefghijklmnopqrstu', 'zorro', '2026-12'), { ok: false, code: 'ALIAS_LARGO' })
})

void test('rejects an avatar outside the fixed set', () => {
  assert.deepEqual(validateProfile('Lucía', 'foto-de-lucia', '2026-12'), { ok: false, code: 'AVATAR_DESCONOCIDO' })
})
