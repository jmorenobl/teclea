// Every demo scenario lives in this file: they share the demo family, so they run one after another.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Backend } from '../src/server/backend.ts'
import { enterDemo, finishGame, listProfiles, restoreDemo } from '../src/server/index.ts'
import { assertAliases, assertFamilyProfiles, assertOpenLevels, config, familyWithProfiles, game, nobody, profileNamed } from './family-steps.ts'

/** Dado que ha entrado en la demostración: the demo's client, or the anonymous one if entering failed (a Dado checks nothing). */
async function enteredDemo(): Promise<Backend> {
  const anonymous = nobody()
  const entry = await enterDemo(anonymous, config())
  return entry.ok ? entry.value : anonymous
}

const SEEDED_LEVELS = '1-1, 1-2, 1-3, 1-jefe, 2-1'

await test('DEM-001 Se entra en la demostración sin registrarse', async () => {
  // Dado que nadie ha iniciado sesión
  const anonymous = nobody()
  // Cuando entra en la demostración
  const entry = await enterDemo(anonymous, config())
  // Entonces los perfiles de su familia son "Leo"
  assert.ok(entry.ok, `entering the demo was rejected with ${entry.ok ? '' : entry.code}`)
  await assertFamilyProfiles(entry.value, 'Leo')
  // Y los niveles abiertos de "Leo" son "1-1, 1-2, 1-3, 1-jefe, 2-1"
  const leo = await profileNamed(entry.value, 'Leo')
  await assertOpenLevels(entry.value, leo.id, SEEDED_LEVELS)
})

await test('DEM-002 Restaurar la demostración borra lo jugado en ella', async () => {
  // Dado que ha entrado en la demostración
  const demo = await enteredDemo()
  // Y que "Leo" termina el nivel "2-1" con "190" aciertos en "200" pulsaciones y "120" segundos
  const profiles = await listProfiles(demo)
  const leoId = profiles.ok ? (profiles.value.find((profile) => profile.alias === 'Leo')?.id ?? '') : ''
  await finishGame(demo, leoId, game('2-1', { hits: 190, keystrokes: 200, seconds: 120 }))
  // Cuando se restaura la demostración
  await restoreDemo(config())
  // Entonces los niveles abiertos de "Leo" son "1-1, 1-2, 1-3, 1-jefe, 2-1"
  const leo = await profileNamed(demo, 'Leo')
  await assertOpenLevels(demo, leo.id, SEEDED_LEVELS)
})

await test('DEM-003 La demostración no ve otras familias', async () => {
  // Dado que la familia de "Marta" tiene los perfiles "Lucía"
  await familyWithProfiles('Marta', 'Lucía')
  // Y que ha entrado en la demostración
  const demo = await enteredDemo()
  // Cuando consulta los perfiles de su familia
  const profiles = await listProfiles(demo)
  // Entonces los perfiles de su familia son "Leo"
  assertAliases(profiles, 'Leo')
})
