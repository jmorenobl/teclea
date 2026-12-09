import type { Metadata } from 'next'
import Link from 'next/link'
import { levelById } from '../../../../content/levels.ts'
import type { Messages } from '../../../../i18n/messages.ts'
import { progressOf } from '../../../../server/index.ts'
import { avatarEmoji } from '../../../../ui/avatars.ts'
import { TopBar } from '../../../../ui/TopBar.tsx'
import { requireAdult } from '../../../../web/auth.ts'
import { pageLang } from '../../../../web/page-lang.ts'
import { familyProfile, playDay } from '../../../../web/profile.ts'

type Props = { params: Promise<{ lang: string; perfil: string }> }

const WORLDS = ['1', '2', '3', '4', '5', '6'] as const
const STAGES = ['1', '2', '3', 'jefe'] as const

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageLang(params)
  return { title: t.map.choose }
}

export default async function LevelMap({ params }: Props) {
  const { lang, t } = await pageLang(params)
  const adult = await requireAdult(lang)
  const profile = await familyProfile(adult, (await params).perfil)
  const progress = await progressOf(adult.backend, profile.id)
  const day = await playDay(adult, profile)
  const open = new Set(progress.ok ? progress.value.open : ['1-1'])
  const stars = new Map(progress.ok ? progress.value.best.map((b) => [b.level, b.stars]) : [])
  return (
    <>
      <TopBar lang={lang} otherLang={t.common.otherLangCode} otherLangLabel={t.common.otherLang}>
        <Link href={`/${lang}/familia`}>{t.common.back}</Link>
      </TopBar>
      <main className="page stack wide">
        <h1>
          <span aria-hidden="true">{avatarEmoji(profile.avatar)} </span>
          {t.map.title} {profile.alias}
        </h1>
        <p className="streak">
          {t.map.dayStreak}: <strong>{day.streak}</strong>
        </p>
        {!day.canPlay && (
          <p className="notice warn" role="status">
            {t.map.dailyLimit}
          </p>
        )}
        {WORLDS.map((world) => (
          <World key={world} world={world} t={t} href={(level) => `/${lang}/familia/${profile.id}/jugar/${level}`} open={open} stars={stars} canPlay={day.canPlay} />
        ))}
      </main>
    </>
  )
}

interface WorldProps {
  readonly world: (typeof WORLDS)[number]
  readonly t: Messages
  readonly href: (level: string) => string
  readonly open: ReadonlySet<string>
  readonly stars: ReadonlyMap<string, number>
  readonly canPlay: boolean
}

function World({ world, t, href, open, stars, canPlay }: WorldProps) {
  const ready = levelById(`${world}-1`) !== undefined
  return (
    <section className="world card stack" aria-labelledby={`world-${world}`}>
      <h2 id={`world-${world}`}>
        {t.map.world} {world}: {t.map.worlds[world]}
      </h2>
      {ready ? (
        <ol className="levels">
          {STAGES.map((stage) => {
            const level = `${world}-${stage}`
            const name = stage === 'jefe' ? t.map.boss : `${t.map.level} ${stage}`
            const best = stars.get(level) ?? 0
            const playable = open.has(level) && canPlay
            return (
              <li key={level} className={`level${stage === 'jefe' ? ' boss' : ''}${open.has(level) ? '' : ' locked'}`}>
                {playable ? <Link href={href(level)} prefetch={false}>{name}</Link> : <span>{name}{open.has(level) ? '' : ` (${t.map.locked})`}</span>}
                <span className="level-stars" aria-label={`${String(best)} ${t.map.stars}`}>
                  {'★'.repeat(best)}
                  <span className="stars-empty">{'☆'.repeat(3 - best)}</span>
                </span>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="muted">{t.map.soon}</p>
      )}
    </section>
  )
}
