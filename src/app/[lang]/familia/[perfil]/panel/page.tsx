import type { Metadata } from 'next'
import Link from 'next/link'
import type { Messages } from '../../../../../i18n/messages.ts'
import { currentLevel, hardestKeys, practiceMinutes, weeklyProgress } from '../../../../../server/index.ts'
import type { DayMinutes, WeekStats } from '../../../../../server/model.ts'
import { avatarEmoji } from '../../../../../ui/avatars.ts'
import { TopBar } from '../../../../../ui/TopBar.tsx'
import { requireAdult } from '../../../../../web/auth.ts'
import { pageLang } from '../../../../../web/page-lang.ts'
import { familyProfile } from '../../../../../web/profile.ts'
import { daysBefore, localDay } from '../../../../../web/today.ts'

type Props = { params: Promise<{ lang: string; perfil: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageLang(params)
  return { title: t.family.panel }
}

export default async function Panel({ params }: Props) {
  const { lang, t } = await pageLang(params)
  const adult = await requireAdult(lang)
  const profile = await familyProfile(adult, (await params).perfil)
  const today = localDay(new Date())
  const [minutes, weeks, hardest, level] = await Promise.all([
    practiceMinutes(adult.backend, profile.id, { from: daysBefore(today, 6), to: today }),
    weeklyProgress(adult.backend, profile.id),
    hardestKeys(adult.backend, profile.id),
    currentLevel(adult.backend, profile.id),
  ])
  return (
    <>
      <TopBar lang={lang} otherLang={t.common.otherLangCode} otherLangLabel={t.common.otherLang}>
        <Link href={`/${lang}/familia`}>{t.common.back}</Link>
      </TopBar>
      <main className="page stack">
        <h1>
          <span aria-hidden="true">{avatarEmoji(profile.avatar)} </span>
          {t.panel.title} {profile.alias}
        </h1>
        {level.ok && (
          <p className="lead">
            {t.panel.current}: <strong>{level.value}</strong>
          </p>
        )}
        <Minutes t={t} days={minutes.ok ? minutes.value : []} lang={lang} />
        <Weeks t={t} weeks={weeks.ok ? weeks.value : []} />
        <section className="card stack">
          <h2>{t.panel.hardest}</h2>
          {hardest.ok && hardest.value.length > 0 ? (
            <p className="keys">
              {hardest.value.map((key) => (
                <kbd key={key}>{key === ' ' ? '␣' : key}</kbd>
              ))}
            </p>
          ) : (
            <p className="muted">{t.panel.noHardest}</p>
          )}
        </section>
      </main>
    </>
  )
}

function Minutes({ t, days, lang }: { t: Messages; days: readonly DayMinutes[]; lang: string }) {
  const most = Math.max(15, ...days.map((day) => day.minutes))
  const format = new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', timeZone: 'UTC' })
  return (
    <section className="card stack">
      <h2>{t.panel.minutes}</h2>
      <table className="bars">
        <tbody>
          {days.map((day) => (
            <tr key={day.date}>
              <th scope="row">{format.format(new Date(`${day.date}T12:00:00Z`))}</th>
              <td>
                <span className="bar" style={{ width: `${String((day.minutes / most) * 100)}%` }} />
                <span className="bar-value">{day.minutes} min</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function Weeks({ t, weeks }: { t: Messages; weeks: readonly WeekStats[] }) {
  return (
    <section className="card stack">
      <h2>{t.panel.weeks}</h2>
      {weeks.length === 0 ? (
        <p className="muted">{t.panel.noWeeks}</p>
      ) : (
        <table className="weeks">
          <thead>
            <tr>
              <th scope="col">{t.panel.week}</th>
              <th scope="col">{t.panel.accuracy}</th>
              <th scope="col">{t.panel.speed}</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week.week}>
                <th scope="row">{week.week}</th>
                <td>{week.accuracy} %</td>
                <td>{week.wpm}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
