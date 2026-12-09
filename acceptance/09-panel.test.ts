import assert from 'node:assert/strict'
import { test } from 'node:test'
import { currentLevel, finishGame, hardestKeys, practiceMinutes, weeklyProgress } from '../src/server/index.ts'
import { familyWithProfiles, game, type Adult } from './family-steps.ts'
import { list } from './steps.ts'

interface PlayedRow {
  readonly date: string
  readonly seconds: number
  readonly hits: number
  readonly keystrokes: number
}

/** Dado que "<alias>", de la familia de "<adult>", ha jugado estas partidas (all in level 1-1). */
async function profileThatPlayed(adultName: string, alias: string, rows: readonly PlayedRow[]): Promise<{ adult: Adult; profileId: string }> {
  const { adult, ids } = await familyWithProfiles(adultName, alias)
  const [profileId = ''] = ids
  let minute = 0
  for (const row of rows) {
    await finishGame(adult.backend, profileId, game('1-1', { hits: row.hits, keystrokes: row.keystrokes, seconds: row.seconds }, row.date, minute))
    minute++
  }
  return { adult, profileId }
}

const PLAYED: readonly PlayedRow[] = [
  { date: '2026-12-07', seconds: 120, hits: 95, keystrokes: 100 },
  { date: '2026-12-07', seconds: 150, hits: 180, keystrokes: 200 },
  { date: '2026-12-09', seconds: 90, hits: 50, keystrokes: 60 },
]

await test('PAN-001 Minutos de práctica por día, también los días sin jugar', async () => {
  // Dado que "Lucía", de la familia de "Marta", ha jugado estas partidas
  const { adult: marta, profileId: lucia } = await profileThatPlayed('Marta', 'Lucía', PLAYED)
  // Cuando "Marta" consulta los minutos de "Lucía" del "2026-12-07" al "2026-12-09"
  const minutes = await practiceMinutes(marta.backend, lucia, { from: '2026-12-07', to: '2026-12-09' })
  // Entonces los minutos por día son
  assert.ok(minutes.ok, `the minutes were rejected with ${minutes.ok ? '' : minutes.code}`)
  assert.deepEqual(
    minutes.value.map((day) => ({ date: day.date, minutes: day.minutes })),
    [
      { date: '2026-12-07', minutes: 4 },
      { date: '2026-12-08', minutes: 0 },
      { date: '2026-12-09', minutes: 1 },
    ],
  )
})

await test('PAN-002 Precisión y velocidad por semana', async () => {
  // Dado que "Lucía", de la familia de "Marta", ha jugado estas partidas
  const { adult: marta, profileId: lucia } = await profileThatPlayed('Marta', 'Lucía', [
    ...PLAYED,
    { date: '2026-12-14', seconds: 60, hits: 90, keystrokes: 100 },
  ])
  // Cuando "Marta" consulta las semanas de "Lucía"
  const weeks = await weeklyProgress(marta.backend, lucia)
  // Entonces las semanas son
  assert.ok(weeks.ok, `the weeks were rejected with ${weeks.ok ? '' : weeks.code}`)
  assert.deepEqual(
    weeks.value.map((week) => ({ week: week.week, accuracy: week.accuracy, wpm: week.wpm })),
    [
      { week: '2026-12-07', accuracy: 90, wpm: 10 },
      { week: '2026-12-14', accuracy: 90, wpm: 18 },
    ],
  )
})

await test('PAN-003 Las teclas que más le cuestan', async () => {
  // Dado que "Lucía", de la familia de "Marta", tiene estas cuentas por carácter
  const tallies = [
    { char: 's', hits: 18, misses: 2 },
    { char: 'ñ', hits: 6, misses: 4 },
    { char: 'k', hits: 8, misses: 4 },
  ]
  const { adult: marta, ids } = await familyWithProfiles('Marta', 'Lucía')
  const [lucia = ''] = ids
  const hits = tallies.reduce((sum, tally) => sum + tally.hits, 0)
  const keystrokes = tallies.reduce((sum, tally) => sum + tally.hits + tally.misses, 0)
  await finishGame(marta.backend, lucia, { ...game('1-1', { hits, keystrokes, seconds: 60 }), tallies })
  // Cuando "Marta" consulta las teclas que más le cuestan a "Lucía"
  const keys = await hardestKeys(marta.backend, lucia)
  // Entonces son "ñ, k"
  assert.ok(keys.ok, `the keys were rejected with ${keys.ok ? '' : keys.code}`)
  assert.deepEqual([...keys.value], list('ñ, k'))
})

await test('PAN-004 El nivel en que va', async () => {
  // Dado que "Lucía", de la familia de "Marta", ha superado los niveles "1-1, 1-2, 1-3"
  const { adult: marta, ids } = await familyWithProfiles('Marta', 'Lucía')
  const [lucia = ''] = ids
  for (const level of list('1-1, 1-2, 1-3')) {
    await finishGame(marta.backend, lucia, game(level, { hits: 200, keystrokes: 200, seconds: 60 }))
  }
  // Cuando "Marta" consulta en qué nivel va "Lucía"
  const level = await currentLevel(marta.backend, lucia)
  // Entonces va en el nivel "1-jefe"
  assert.ok(level.ok, `the level was rejected with ${level.ok ? '' : level.code}`)
  assert.equal(level.value, '1-jefe')
})
