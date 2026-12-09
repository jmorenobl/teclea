import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { LEVELS, levelById } from '../../../../../../content/levels.ts'
import { pickWords } from '../../../../../../game/index.ts'
import type { Messages } from '../../../../../../i18n/messages.ts'
import { hardestKeys, progressOf } from '../../../../../../server/index.ts'
import { Game } from '../../../../../../ui/Game.tsx'
import { requireAdult } from '../../../../../../web/auth.ts'
import { pageLang } from '../../../../../../web/page-lang.ts'
import { familyProfile, playDay } from '../../../../../../web/profile.ts'
import { seededRandom } from '../../../../../../web/seed.ts'
import { saveGameAction } from '../../../actions.ts'

type Props = { params: Promise<{ lang: string; perfil: string; nivel: string }> }

function titleOf(t: Messages, world: number, stage: string): string {
  return `${t.game.world} ${String(world)} · ${stage === 'jefe' ? t.game.boss : `${t.game.level} ${stage}`}`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageLang(params)
  const level = levelById((await params).nivel)
  return { title: level === undefined ? t.common.appName : titleOf(t, level.world, level.stage) }
}

export default async function Play({ params }: Props) {
  const { lang, t } = await pageLang(params)
  const { perfil, nivel } = await params
  const level = levelById(nivel)
  if (level === undefined) notFound()
  const adult = await requireAdult(lang)
  const profile = await familyProfile(adult, perfil)
  const mapHref = `/${lang}/familia/${profile.id}`
  const progress = await progressOf(adult.backend, profile.id)
  if (!progress.ok || !progress.value.open.includes(level.id)) redirect(mapHref)
  const day = await playDay(adult, profile)
  if (!day.canPlay) redirect(mapHref)
  const weak = await hardestKeys(adult.backend, profile.id)
  // Seeded: the same words for every render of this visit; other words after the next saved game.
  const random = seededRandom(`${profile.id}:${level.id}:${String(day.gamesPlayed)}`)
  const text = pickWords(level.words, weak.ok ? weak.value : [], level.count, random).join(' ')
  const next = LEVELS[LEVELS.indexOf(level) + 1]
  return (
    <main>
      <Game
        title={titleOf(t, level.world, level.stage)}
        text={text}
        tallies={[]}
        speedTarget={level.speedTarget}
        t={t.game}
        mapHref={mapHref}
        {...(next === undefined ? {} : { nextHref: `${mapHref}/jugar/${next.id}` })}
        onFinish={saveGameAction.bind(null, lang, profile.id, level.id)}
      />
    </main>
  )
}
