import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isLang, langFromAcceptLanguage } from './config.ts'

void test('picks the first supported language of the header', () => {
  assert.equal(langFromAcceptLanguage('en-GB,en;q=0.9,es;q=0.8'), 'en')
  assert.equal(langFromAcceptLanguage('fr-FR,es;q=0.5'), 'es')
})

void test('defaults to Spanish', () => {
  assert.equal(langFromAcceptLanguage(null), 'es')
  assert.equal(langFromAcceptLanguage('de,fr'), 'es')
})

void test('knows its languages', () => {
  assert.equal(isLang('es'), true)
  assert.equal(isLang('pt'), false)
})
