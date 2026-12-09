import assert from 'node:assert/strict'
import { test } from 'node:test'
import { serviceClient } from '../src/server/backend.ts'
import { createProfile, deleteProfile, exportFamilyData, finishGame, listProfiles, progressOf, setDailyLimit } from '../src/server/index.ts'
import {
  CONSENT_VERSION,
  assertAliases,
  assertFamilyProfiles,
  assertOpenLevels,
  assertRejected,
  config,
  familyWithProfiles,
  game,
  nobody,
  playGames,
  profileNamed,
  signedIn,
  withProfiles,
} from './family-steps.ts'

/** An alias cell: `""` is the empty alias and `"   "` three spaces; any other cell is the alias itself. */
function aliasCell(value: string): string {
  return value.length >= 2 && value.startsWith('"') && value.endsWith('"') ? value.slice(1, -1) : value
}

/** "creado" for a created profile, or the code it was rejected with. */
function rowResult(outcome: { readonly ok: true } | { readonly ok: false; readonly code: string }): string {
  return outcome.ok ? 'creado' : outcome.code
}

/** Entonces en la base quedan "<n>" partidas de "<alias>": counted bypassing RLS, by the family's owner and the alias. */
async function gamesInBase(ownerId: string, alias: string): Promise<number> {
  const service = serviceClient(config())
  const profiles = await service.from('profiles').select('id').eq('owner_id', ownerId).eq('alias', alias)
  assert.equal(profiles.error, null, 'reading the profiles')
  const ids = profiles.data.map((profile) => profile.id)
  const games = await service.from('games').select('id', { count: 'exact', head: true }).in('profile_id', ids)
  assert.equal(games.error, null, 'counting the games')
  return games.count ?? -1
}

/** Every game of a family in the base, whatever profile it belongs to. */
async function familyGamesInBase(ownerId: string): Promise<number> {
  const games = await serviceClient(config()).from('games').select('id', { count: 'exact', head: true }).eq('owner_id', ownerId)
  assert.equal(games.error, null, 'counting the games')
  return games.count ?? -1
}

await test('FAM-001 Un adulto crea un perfil y lo ve en su familia', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Cuando crea el perfil "Lucía" con el avatar "zorro" y su consentimiento
  await createProfile(marta.backend, { alias: 'Lucía', avatar: 'zorro', consentVersion: CONSENT_VERSION })
  // Entonces los perfiles de su familia son "Lucía"
  await assertFamilyProfiles(marta.backend, 'Lucía')
})

await test('FAM-002 Sin consentimiento no se crea el perfil', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Cuando crea el perfil "Lucía" con el avatar "zorro" sin su consentimiento
  const created = await createProfile(marta.backend, { alias: 'Lucía', avatar: 'zorro', consentVersion: null })
  // Entonces se rechaza con el código "SIN_CONSENTIMIENTO"
  assertRejected(created, 'SIN_CONSENTIMIENTO')
  // Y los perfiles de su familia son ""
  await assertFamilyProfiles(marta.backend, '')
})

await test('FAM-003 El consentimiento guarda quién lo dio y qué versión del texto', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Y que la versión vigente del texto de consentimiento es "2026-12"
  const consentVersion = '2026-12'
  // Cuando crea el perfil "Lucía" con el avatar "zorro" y su consentimiento
  await createProfile(marta.backend, { alias: 'Lucía', avatar: 'zorro', consentVersion })
  // Entonces el consentimiento del perfil "Lucía" es de "Marta" con la versión "2026-12"
  const data = await exportFamilyData(marta.backend)
  assert.ok(data.ok, `the download was rejected with ${data.ok ? '' : data.code}`)
  const lucia = data.value.profiles.find((profile) => profile.alias === 'Lucía')
  assert.ok(lucia, 'no profile "Lucía"')
  const consent = data.value.consents.find((entry) => entry.profileId === lucia.id)
  assert.ok(consent, 'no consent for "Lucía"')
  assert.equal(consent.givenBy, marta.id, 'given by Marta')
  assert.equal(consent.textVersion, '2026-12', 'text version')
})

await test('FAM-004 El alias se guarda sin los espacios de alrededor', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Cuando crea el perfil "  Lucía  " con el avatar "zorro" y su consentimiento
  await createProfile(marta.backend, { alias: '  Lucía  ', avatar: 'zorro', consentVersion: CONSENT_VERSION })
  // Entonces los perfiles de su familia son "Lucía"
  await assertFamilyProfiles(marta.backend, 'Lucía')
})

await test('FAM-005 Los límites del alias', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Cuando intenta crear con el avatar "zorro" y su consentimiento estos perfiles
  const rows = [
    { alias: '""', result: 'ALIAS_VACIO' },
    { alias: '"   "', result: 'ALIAS_VACIO' },
    { alias: 'A', result: 'creado' },
    { alias: 'Abcdefghijklmnopqrst', result: 'creado' },
    { alias: 'Abcdefghijklmnopqrstu', result: 'ALIAS_LARGO' },
  ]
  const outcomes = []
  for (const row of rows) {
    outcomes.push(await createProfile(marta.backend, { alias: aliasCell(row.alias), avatar: 'zorro', consentVersion: CONSENT_VERSION }))
  }
  // Entonces cada uno tiene el resultado de su fila
  assert.deepEqual(
    outcomes.map(rowResult),
    rows.map((row) => row.result),
  )
})

await test('FAM-006 Un alias no se repite en la familia, aunque cambien las mayúsculas', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Y que su familia tiene los perfiles "Lucía"
  await withProfiles(marta, 'Lucía')
  // Cuando crea el perfil "lucía" con el avatar "buho" y su consentimiento
  const created = await createProfile(marta.backend, { alias: 'lucía', avatar: 'buho', consentVersion: CONSENT_VERSION })
  // Entonces se rechaza con el código "ALIAS_REPETIDO"
  assertRejected(created, 'ALIAS_REPETIDO')
  // Y los perfiles de su familia son "Lucía"
  await assertFamilyProfiles(marta.backend, 'Lucía')
})

await test('FAM-007 Otra familia puede usar el mismo alias', async () => {
  // Dado que la familia de "Marta" tiene los perfiles "Lucía"
  await familyWithProfiles('Marta', 'Lucía')
  // Y que "Rosa" ha iniciado sesión
  const rosa = await signedIn('Rosa')
  // Cuando crea el perfil "Lucía" con el avatar "buho" y su consentimiento
  await createProfile(rosa.backend, { alias: 'Lucía', avatar: 'buho', consentVersion: CONSENT_VERSION })
  // Entonces los perfiles de su familia son "Lucía"
  await assertFamilyProfiles(rosa.backend, 'Lucía')
})

await test('FAM-008 Un avatar que no existe se rechaza', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Cuando crea el perfil "Lucía" con el avatar "foto-de-lucia" y su consentimiento
  const created = await createProfile(marta.backend, { alias: 'Lucía', avatar: 'foto-de-lucia', consentVersion: CONSENT_VERSION })
  // Entonces se rechaza con el código "AVATAR_DESCONOCIDO"
  assertRejected(created, 'AVATAR_DESCONOCIDO')
})

await test('FAM-009 Como mucho seis perfiles por familia', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Y que su familia tiene los perfiles "Ana, Bea, Carlos, Dani, Elena"
  await withProfiles(marta, 'Ana, Bea, Carlos, Dani, Elena')
  // Cuando intenta crear con el avatar "zorro" y su consentimiento estos perfiles
  const rows = [
    { alias: 'Fran', result: 'creado' },
    { alias: 'Gloria', result: 'LIMITE_PERFILES' },
  ]
  const outcomes = []
  for (const row of rows) {
    outcomes.push(await createProfile(marta.backend, { alias: row.alias, avatar: 'zorro', consentVersion: CONSENT_VERSION }))
  }
  // Entonces cada uno tiene el resultado de su fila
  assert.deepEqual(
    outcomes.map(rowResult),
    rows.map((row) => row.result),
  )
})

await test('FAM-010 Otra familia no ve los perfiles', async () => {
  // Dado que la familia de "Marta" tiene los perfiles "Lucía, Pablo"
  await familyWithProfiles('Marta', 'Lucía, Pablo')
  // Y que "Rosa" ha iniciado sesión
  const rosa = await signedIn('Rosa')
  // Cuando consulta los perfiles de su familia
  const profiles = await listProfiles(rosa.backend)
  // Entonces los perfiles de su familia son ""
  assertAliases(profiles, '')
})

await test('FAM-011 Otra familia no puede leer el progreso de un perfil ajeno', async () => {
  // Dado que la familia de "Marta" tiene los perfiles "Lucía"
  const { ids } = await familyWithProfiles('Marta', 'Lucía')
  const [lucia = ''] = ids
  // Y que "Rosa" ha iniciado sesión
  const rosa = await signedIn('Rosa')
  // Cuando consulta el progreso del perfil "Lucía" de "Marta"
  const progress = await progressOf(rosa.backend, lucia)
  // Entonces se rechaza con el código "PERFIL_NO_ENCONTRADO"
  assertRejected(progress, 'PERFIL_NO_ENCONTRADO')
})

await test('FAM-012 Sin sesión no se ve ningún perfil', async () => {
  // Dado que la familia de "Marta" tiene los perfiles "Lucía"
  await familyWithProfiles('Marta', 'Lucía')
  // Y que nadie ha iniciado sesión
  const anonymous = nobody()
  // Cuando consulta los perfiles de su familia
  const profiles = await listProfiles(anonymous)
  // Entonces se rechaza con el código "SIN_SESION"
  assertRejected(profiles, 'SIN_SESION')
})

await test('FAM-013 Al acabar una partida se guarda su resultado en el perfil', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Y que su familia tiene los perfiles "Lucía"
  const [lucia = ''] = await withProfiles(marta, 'Lucía')
  // Cuando "Lucía" termina el nivel "1-1" con "186" aciertos en "200" pulsaciones y "120" segundos
  await finishGame(marta.backend, lucia, game('1-1', { hits: 186, keystrokes: 200, seconds: 120 }))
  // Entonces la mejor marca de "Lucía" en el nivel "1-1" es "2" estrellas
  const progress = await progressOf(marta.backend, lucia)
  assert.ok(progress.ok, `the progress was rejected with ${progress.ok ? '' : progress.code}`)
  const best = progress.value.best.find((entry) => entry.level === '1-1')
  assert.ok(best, 'no best mark in "1-1"')
  assert.equal(best.stars, 2)
  // Y los niveles abiertos de "Lucía" son "1-1, 1-2"
  await assertOpenLevels(marta.backend, lucia, '1-1, 1-2')
})

await test('FAM-014 El progreso de dos hermanos no se mezcla', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Y que su familia tiene los perfiles "Lucía, Pablo"
  const [lucia = '', pablo = ''] = await withProfiles(marta, 'Lucía, Pablo')
  // Cuando "Lucía" termina el nivel "1-1" con "186" aciertos en "200" pulsaciones y "120" segundos
  await finishGame(marta.backend, lucia, game('1-1', { hits: 186, keystrokes: 200, seconds: 120 }))
  // Entonces los niveles abiertos de "Lucía" son "1-1, 1-2"
  await assertOpenLevels(marta.backend, lucia, '1-1, 1-2')
  // Y los niveles abiertos de "Pablo" son "1-1"
  await assertOpenLevels(marta.backend, pablo, '1-1')
})

await test('FAM-015 Borrar un perfil borra todo su progreso', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Y que su familia tiene los perfiles "Lucía, Pablo"
  const [lucia = '', pablo = ''] = await withProfiles(marta, 'Lucía, Pablo')
  // Y que "Lucía" ha jugado "3" partidas y "Pablo" "2"
  await playGames(marta.backend, lucia, 3)
  await playGames(marta.backend, pablo, 2)
  // Cuando borra el perfil "Lucía"
  await deleteProfile(marta.backend, lucia)
  // Entonces los perfiles de su familia son "Pablo"
  await assertFamilyProfiles(marta.backend, 'Pablo')
  // Y en la base quedan "0" partidas de "Lucía" y "2" de "Pablo"
  assert.equal(await gamesInBase(marta.id, 'Lucía'), 0, 'games of Lucía')
  assert.equal(await gamesInBase(marta.id, 'Pablo'), 2, 'games of Pablo')
  assert.equal(await familyGamesInBase(marta.id), 0 + 2, 'games of the family, none left without a profile')
})

await test('FAM-016 El adulto descarga los datos de su familia', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Y que su familia tiene los perfiles "Lucía, Pablo"
  const [lucia = '', pablo = ''] = await withProfiles(marta, 'Lucía, Pablo')
  // Y que "Lucía" ha jugado "3" partidas y "Pablo" "2"
  await playGames(marta.backend, lucia, 3)
  await playGames(marta.backend, pablo, 2)
  // Cuando descarga los datos de su familia
  const data = await exportFamilyData(marta.backend)
  // Entonces la descarga tiene "2" perfiles, "5" partidas y "2" consentimientos
  assert.ok(data.ok, `the download was rejected with ${data.ok ? '' : data.code}`)
  assert.equal(data.value.profiles.length, 2, 'profiles')
  assert.equal(data.value.games.length, 5, 'games')
  assert.equal(data.value.consents.length, 2, 'consents')
})

await test('FAM-017 El límite diario se fija por perfil', async () => {
  // Dado que "Marta" ha iniciado sesión
  const marta = await signedIn('Marta')
  // Y que su familia tiene los perfiles "Lucía, Pablo"
  const [lucia = ''] = await withProfiles(marta, 'Lucía, Pablo')
  // Cuando fija un límite diario de "15" minutos para "Lucía"
  await setDailyLimit(marta.backend, lucia, 15)
  // Entonces el límite diario de "Lucía" es de "15" minutos
  assert.equal((await profileNamed(marta.backend, 'Lucía')).dailyLimitMinutes, 15)
  // Y "Pablo" no tiene límite diario
  assert.equal((await profileNamed(marta.backend, 'Pablo')).dailyLimitMinutes, null)
})
