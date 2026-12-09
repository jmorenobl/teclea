import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pickWords, typeKeys, weakKeys } from '../src/game/index.ts'
import { list, presses, seededRandom } from './steps.ts'

interface Tally {
  readonly char: string
  readonly hits: number
  readonly misses: number
}

/** Entonces el carácter "<char>" tiene "<hits>" aciertos y "<misses>" fallos */
function assertTally(tallies: readonly Tally[], char: string, hits: number, misses: number): void {
  const tally = tallies.find((entry) => entry.char === char)
  assert.ok(tally, `no tally for "${char}"`)
  assert.equal(tally.hits, hits, 'hits')
  assert.equal(tally.misses, misses, 'misses')
}

/** Entonces "<weak>" de las "<count>" palabras llevan una tecla débil */
function assertWeakWords(picked: readonly string[], levelWords: readonly string[], weak: readonly string[], counts: { withWeak: number; total: number }): void {
  assert.equal(picked.length, counts.total, 'number of words')
  for (const word of picked) {
    assert.ok(levelWords.includes(word), `"${word}" is not a word of the level`)
  }
  const withWeak = picked.filter((word) => weak.some((char) => word.includes(char)))
  assert.equal(withWeak.length, counts.withWeak, 'words with a weak key')
}

await test('REP-001 Un fallo cuenta para el carácter que tocaba', () => {
  // Dado el texto "sala"
  const text = 'sala'
  // Cuando pulsa estas teclas
  const state = typeKeys(text, presses(['d', 's']), [])
  // Entonces el carácter "s" tiene "1" aciertos y "1" fallos
  assertTally(state.tallies, 's', 1, 1)
})

await test('REP-002 Las cuentas se acumulan entre partidas', () => {
  // Dado que el carácter "s" lleva "5" aciertos y "1" fallos
  const tallies = [{ char: 's', hits: 5, misses: 1 }]
  // Y el texto "sala"
  const text = 'sala'
  // Cuando pulsa estas teclas
  const state = typeKeys(text, presses(['d', 's']), tallies)
  // Entonces el carácter "s" tiene "6" aciertos y "2" fallos
  assertTally(state.tallies, 's', 6, 2)
})

await test('REP-003 Son débiles las tres peores con intentos suficientes y menos del 90 %', () => {
  // Dadas estas cuentas por carácter
  const tallies = [
    { char: 's', hits: 18, misses: 2 },
    { char: 'd', hits: 17, misses: 3 },
    { char: 'ñ', hits: 6, misses: 4 },
    { char: 'g', hits: 3, misses: 3 },
    { char: 'k', hits: 8, misses: 4 },
    { char: 'j', hits: 7, misses: 3 },
  ]
  // Cuando se calculan las teclas débiles
  const weak = weakKeys(tallies)
  // Entonces las teclas débiles son "ñ, k, j"
  assert.deepEqual(weak, list('ñ, k, j'))
})

await test('REP-004 A igual precisión, antes la de más fallos y después por orden alfabético', () => {
  // Dadas estas cuentas por carácter
  const tallies = [
    { char: 'f', hits: 7, misses: 3 },
    { char: 'a', hits: 7, misses: 3 },
    { char: 'l', hits: 14, misses: 6 },
    { char: 'h', hits: 9, misses: 1 },
  ]
  // Cuando se calculan las teclas débiles
  const weak = weakKeys(tallies)
  // Entonces las teclas débiles son "l, a, f"
  assert.deepEqual(weak, list('l, a, f'))
})

await test('REP-005 Sin ninguna por debajo del 90 % no hay teclas débiles', () => {
  // Dadas estas cuentas por carácter
  const tallies = [
    { char: 's', hits: 9, misses: 1 },
    { char: 'd', hits: 20, misses: 0 },
  ]
  // Cuando se calculan las teclas débiles
  const weak = weakKeys(tallies)
  // Entonces las teclas débiles son ""
  assert.deepEqual(weak, list(''))
})

await test('REP-006 La mitad de las palabras llevan una tecla débil', () => {
  // Dado un nivel con las palabras "sala, hada, falda, daña, ñaña, gala"
  const words = list('sala, hada, falda, daña, ñaña, gala')
  // Y las teclas débiles "ñ"
  const weak = list('ñ')
  // Cuando se prepara una partida de "10" palabras
  const picked = pickWords(words, weak, 10, seededRandom(6))
  // Entonces "5" de las "10" palabras llevan una tecla débil
  assertWeakWords(picked, words, weak, { withWeak: 5, total: 10 })
})

await test('REP-007 Con un número impar de palabras, la mitad hacia abajo', () => {
  // Dado un nivel con las palabras "sala, hada, falda, daña, ñaña, gala"
  const words = list('sala, hada, falda, daña, ñaña, gala')
  // Y las teclas débiles "ñ"
  const weak = list('ñ')
  // Cuando se prepara una partida de "9" palabras
  const picked = pickWords(words, weak, 9, seededRandom(7))
  // Entonces "4" de las "9" palabras llevan una tecla débil
  assertWeakWords(picked, words, weak, { withWeak: 4, total: 9 })
})

await test('REP-008 Si ninguna palabra del nivel lleva la tecla débil, la partida sale igual', () => {
  // Dado un nivel con las palabras "sala, hada, falda"
  const words = list('sala, hada, falda')
  // Y las teclas débiles "ñ"
  const weak = list('ñ')
  // Cuando se prepara una partida de "4" palabras
  const picked = pickWords(words, weak, 4, seededRandom(8))
  // Entonces "0" de las "4" palabras llevan una tecla débil
  assertWeakWords(picked, words, weak, { withWeak: 0, total: 4 })
})
