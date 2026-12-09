import assert from 'node:assert/strict'
import { test } from 'node:test'
import { computeSpeed, isLevelPassed, openLevels, recordLevel } from '../src/game/index.ts'
import { list, yes } from './steps.ts'

await test('PRO-001 Al empezar solo está abierto el primer nivel', () => {
  // Dado que ha superado los niveles ""
  const passed = list('')
  // Cuando se consultan los niveles abiertos
  const open = openLevels(passed)
  // Entonces los niveles abiertos son "1-1"
  assert.deepEqual(open, list('1-1'))
})

await test('PRO-002 Superar un nivel abre el siguiente', () => {
  // Dado que ha superado los niveles "1-1"
  const passed = list('1-1')
  // Cuando supera el nivel "1-2"
  const progress = recordLevel(passed, '1-2', true)
  // Entonces los niveles abiertos son "1-1, 1-2, 1-3"
  assert.ok(progress.ok, 'expected progress, not a rejection')
  assert.deepEqual(progress.open, list('1-1, 1-2, 1-3'))
})

await test('PRO-003 No superar un nivel no abre el siguiente', () => {
  // Dado que ha superado los niveles "1-1"
  const passed = list('1-1')
  // Cuando no supera el nivel "1-2"
  const progress = recordLevel(passed, '1-2', false)
  // Entonces los niveles abiertos son "1-1, 1-2"
  assert.ok(progress.ok, 'expected progress, not a rejection')
  assert.deepEqual(progress.open, list('1-1, 1-2'))
})

await test('PRO-004 El jefe se abre al superar los tres niveles del mundo', () => {
  // Dado que ha superado los niveles "1-1, 1-2"
  const passed = list('1-1, 1-2')
  // Cuando supera el nivel "1-3"
  const progress = recordLevel(passed, '1-3', true)
  // Entonces los niveles abiertos son "1-1, 1-2, 1-3, 1-jefe"
  assert.ok(progress.ok, 'expected progress, not a rejection')
  assert.deepEqual(progress.open, list('1-1, 1-2, 1-3, 1-jefe'))
})

await test('PRO-005 Vencer al jefe abre el mundo siguiente', () => {
  // Dado que ha superado los niveles "1-1, 1-2, 1-3"
  const passed = list('1-1, 1-2, 1-3')
  // Cuando supera el nivel "1-jefe"
  const progress = recordLevel(passed, '1-jefe', true)
  // Entonces los niveles abiertos son "1-1, 1-2, 1-3, 1-jefe, 2-1"
  assert.ok(progress.ok, 'expected progress, not a rejection')
  assert.deepEqual(progress.open, list('1-1, 1-2, 1-3, 1-jefe, 2-1'))
  // Y el juego no está completado
  assert.equal(progress.completed, false)
})

await test('PRO-006 Fallar un nivel ya superado no cierra nada', () => {
  // Dado que ha superado los niveles "1-1, 1-2"
  const passed = list('1-1, 1-2')
  // Cuando no supera el nivel "1-1"
  const progress = recordLevel(passed, '1-1', false)
  // Entonces los niveles abiertos son "1-1, 1-2, 1-3"
  assert.ok(progress.ok, 'expected progress, not a rejection')
  assert.deepEqual(progress.open, list('1-1, 1-2, 1-3'))
})

await test('PRO-007 La velocidad son aciertos entre cinco por minuto', () => {
  // Dada una partida con "104" aciertos en "120" segundos
  const hits = 104
  const seconds = 120
  // Cuando se calcula su velocidad
  const speed = computeSpeed(hits, seconds)
  // Entonces la velocidad es "10" ppm
  assert.equal(speed, 10)
})

await test('PRO-008 Sin objetivo de velocidad, la velocidad no cuenta', () => {
  // Dado un nivel sin objetivo de velocidad
  const goal = { speedTarget: null }
  // Cuando termina una partida con "190" aciertos en "200" pulsaciones y "300" segundos
  const passed = isLevelPassed(goal, { hits: 190, keystrokes: 200, seconds: 300 })
  // Entonces el nivel está superado
  assert.equal(passed, true)
})

await test('PRO-009 Con objetivo de velocidad hay que alcanzarlo, además de la precisión', () => {
  // Dado un nivel con objetivo de "10" ppm
  const goal = { speedTarget: 10 }
  const rows = [
    { hits: 190, keystrokes: 200, seconds: 228, passed: 'sí' },
    { hits: 190, keystrokes: 200, seconds: 229, passed: 'no' },
    { hits: 179, keystrokes: 200, seconds: 60, passed: 'no' },
  ]
  // Cuando se calculan en ese nivel los resultados de estas partidas
  const results = rows.map((row) => ({
    row,
    passed: isLevelPassed(goal, { hits: row.hits, keystrokes: row.keystrokes, seconds: row.seconds }),
  }))
  // Entonces cada una tiene su resultado de la fila
  for (const { row, passed } of results) {
    const label = `${String(row.hits)}/${String(row.keystrokes)} in ${String(row.seconds)} s`
    assert.equal(passed, yes(row.passed), label)
  }
})

await test('PRO-010 Vencer al último jefe completa el juego', () => {
  // Dado que ha superado todos los niveles salvo "6-jefe"
  const worlds = ['1', '2', '3', '4', '5', '6']
  const levels = ['1', '2', '3', 'jefe']
  const passed = worlds.flatMap((world) => levels.map((level) => `${world}-${level}`)).filter((id) => id !== '6-jefe')
  // Cuando supera el nivel "6-jefe"
  const progress = recordLevel(passed, '6-jefe', true)
  // Entonces el juego está completado con "24" niveles abiertos
  assert.ok(progress.ok, 'expected progress, not a rejection')
  assert.equal(progress.completed, true)
  assert.equal(progress.open.length, 24)
})

await test('PRO-011 Un nivel que no existe se rechaza', () => {
  // Dado que ha superado los niveles "1-1"
  const passed = list('1-1')
  // Cuando supera el nivel "7-1"
  const progress = recordLevel(passed, '7-1', true)
  // Entonces se rechaza con el código "NIVEL_DESCONOCIDO"
  assert.deepEqual(progress, { ok: false, code: 'NIVEL_DESCONOCIDO' })
})

await test('PRO-012 Un nivel aún cerrado no se puede superar', () => {
  // Dado que ha superado los niveles "1-1"
  const passed = list('1-1')
  // Cuando supera el nivel "1-3"
  const progress = recordLevel(passed, '1-3', true)
  // Entonces se rechaza con el código "NIVEL_CERRADO"
  assert.deepEqual(progress, { ok: false, code: 'NIVEL_CERRADO' })
})
