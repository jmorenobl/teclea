import assert from 'node:assert/strict'
import { test } from 'node:test'
import { computeResult, updateBestStars } from '../src/game/index.ts'
import { yes } from './steps.ts'

await test('RES-001 La precisión es aciertos entre pulsaciones', () => {
  // Dada una partida con "48" aciertos en "50" pulsaciones
  const hits = 48
  const keystrokes = 50
  // Cuando se calcula su resultado
  const result = computeResult(hits, keystrokes)
  // Entonces la precisión es "96" %
  assert.ok(result.ok, 'expected a result, not a rejection')
  assert.equal(result.accuracy, 96)
})

await test('RES-002 Superar el nivel y estrellas según la precisión', () => {
  const rows = [
    { hits: 179, keystrokes: 200, accuracy: 89, passed: 'no', stars: 0 },
    { hits: 180, keystrokes: 200, accuracy: 90, passed: 'sí', stars: 1 },
    { hits: 185, keystrokes: 200, accuracy: 92, passed: 'sí', stars: 1 },
    { hits: 186, keystrokes: 200, accuracy: 93, passed: 'sí', stars: 2 },
    { hits: 193, keystrokes: 200, accuracy: 96, passed: 'sí', stars: 2 },
    { hits: 194, keystrokes: 200, accuracy: 97, passed: 'sí', stars: 3 },
    { hits: 200, keystrokes: 200, accuracy: 100, passed: 'sí', stars: 3 },
  ]
  // Cuando se calculan los resultados de estas partidas
  const results = rows.map((row) => ({ row, result: computeResult(row.hits, row.keystrokes) }))
  // Entonces cada una tiene el resultado de su fila
  for (const { row, result } of results) {
    const label = `${String(row.hits)}/${String(row.keystrokes)}`
    assert.ok(result.ok, `${label}: expected a result, not a rejection`)
    assert.equal(result.accuracy, row.accuracy, `${label}: accuracy`)
    assert.equal(result.passed, yes(row.passed), `${label}: passed`)
    assert.equal(result.stars, row.stars, `${label}: stars`)
  }
})

await test('RES-003 Se guarda la mejor marca del nivel', () => {
  // Dado que la mejor marca del nivel es "3" estrellas
  const best = 3
  // Cuando termina una partida del nivel con "2" estrellas
  const newBest = updateBestStars(best, 2)
  // Entonces la mejor marca del nivel sigue siendo "3" estrellas
  assert.equal(newBest, 3)
})

await test('RES-004 Una marca mejor sustituye a la anterior', () => {
  // Dado que la mejor marca del nivel es "2" estrellas
  const best = 2
  // Cuando termina una partida del nivel con "3" estrellas
  const newBest = updateBestStars(best, 3)
  // Entonces la mejor marca del nivel es "3" estrellas
  assert.equal(newBest, 3)
})

await test('RES-005 Una partida sin pulsaciones no tiene resultado', () => {
  // Dada una partida con "0" aciertos en "0" pulsaciones
  const hits = 0
  const keystrokes = 0
  // Cuando se calcula su resultado
  const result = computeResult(hits, keystrokes)
  // Entonces se rechaza con el código "PARTIDA_VACIA"
  assert.deepEqual(result, { ok: false, code: 'PARTIDA_VACIA' })
})
