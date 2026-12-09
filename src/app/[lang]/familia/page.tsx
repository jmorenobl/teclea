import type { Metadata } from 'next'
import Link from 'next/link'
import type { Messages } from '../../../i18n/messages.ts'
import { pick } from '../../../i18n/messages.ts'
import type { Profile } from '../../../server/model.ts'
import { listProfiles } from '../../../server/index.ts'
import { avatarEmoji, AVATARS } from '../../../ui/avatars.ts'
import { TopBar } from '../../../ui/TopBar.tsx'
import { requireAdult } from '../../../web/auth.ts'
import { pageLang, single } from '../../../web/page-lang.ts'
import { signOutAction } from '../account-actions.ts'
import { createProfileAction, deleteProfileAction, setLimitAction } from './actions.ts'

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageLang(params)
  return { title: t.family.title }
}

const OK_MESSAGES = { created: 'created', deleted: 'deleted', limit: 'limitSaved' } as const

export default async function Family({ params, searchParams }: Props) {
  const { lang, t } = await pageLang(params)
  const adult = await requireAdult(lang)
  const query = await searchParams
  const listed = await listProfiles(adult.backend)
  const profiles = listed.ok ? listed.value : []
  const error = pick(t.family.errors, single(query['error']))
  const okKey = pick(OK_MESSAGES, single(query['ok'])) as (typeof OK_MESSAGES)[keyof typeof OK_MESSAGES] | undefined
  return (
    <>
      <TopBar lang={lang} otherLang={t.common.otherLangCode} otherLangLabel={t.common.otherLang}>
        <form action={signOutAction}>
          <input type="hidden" name="lang" value={lang} />
          <button className="button secondary" type="submit">
            {t.common.signOut}
          </button>
        </form>
      </TopBar>
      <main className="page stack">
        <h1>{t.family.title}</h1>
        <p className="muted">
          {t.family.signedInAs} {adult.email}
        </p>
        {error !== undefined && (
          <p className="notice error" role="alert">
            {error}
          </p>
        )}
        {okKey !== undefined && (
          <p className="notice ok" role="status">
            {t.family[okKey]}
          </p>
        )}
        <h2>{t.map.choose}</h2>
        {profiles.length === 0 ? <p>{t.family.none}</p> : <ProfileList lang={lang} t={t} profiles={profiles} />}
        {profiles.length < 6 && <NewProfileForm lang={lang} t={t} />}
        <p>
          <a href={`/${lang}/familia/datos`} download>
            {t.family.download}
          </a>
        </p>
      </main>
    </>
  )
}

function ProfileList({ lang, t, profiles }: { lang: string; t: Messages; profiles: readonly Profile[] }) {
  return (
    <ul className="profiles">
      {profiles.map((profile) => (
        <li key={profile.id} className="card stack">
          <div className="row">
            <span className="avatar" aria-hidden="true">
              {avatarEmoji(profile.avatar)}
            </span>
            <strong className="alias">{profile.alias}</strong>
          </div>
          <div className="row">
            <Link className="button big" href={`/${lang}/familia/${profile.id}`}>
              {t.family.play}
            </Link>
            <Link className="button secondary" href={`/${lang}/familia/${profile.id}/panel`}>
              {t.family.panel}
            </Link>
          </div>
          <ProfileSettings lang={lang} t={t} profile={profile} />
        </li>
      ))}
    </ul>
  )
}

function ProfileSettings({ lang, t, profile }: { lang: string; t: Messages; profile: Profile }) {
  return (
    <details>
      <summary>
        {t.family.settings} {profile.alias}
      </summary>
      <div className="stack settings">
        <form action={setLimitAction} className="stack">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="profile" value={profile.id} />
          <label>
            {t.family.dailyLimit}
            <input type="number" name="minutes" min={1} max={600} defaultValue={profile.dailyLimitMinutes ?? ''} />
          </label>
          <div>
            <button className="button secondary" type="submit">
              {t.family.saveLimit}
            </button>
          </div>
        </form>
        <form action={deleteProfileAction} className="stack">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="profile" value={profile.id} />
          <label>
            {t.family.confirmDelete} ({profile.alias})
            <input type="text" name="confirm" autoComplete="off" required />
          </label>
          <div>
            <button className="button danger" type="submit">
              {t.family.delete}
            </button>
          </div>
        </form>
      </div>
    </details>
  )
}

function NewProfileForm({ lang, t }: { lang: string; t: Messages }) {
  return (
    <form action={createProfileAction} className="card stack">
      <h2>{t.family.newProfile}</h2>
      <input type="hidden" name="lang" value={lang} />
      <label>
        {t.family.alias}
        <input type="text" name="alias" maxLength={20} required autoComplete="off" />
      </label>
      <fieldset className="avatars">
        <legend>{t.family.avatar}</legend>
        {AVATARS.map(([id, emoji], index) => (
          <label key={id} className="avatar-choice">
            <input type="radio" name="avatar" value={id} defaultChecked={index === 0} />
            <span aria-hidden="true">{emoji}</span>
            <span>{t.avatars[id]}</span>
          </label>
        ))}
      </fieldset>
      <label className="check">
        <input type="checkbox" name="consent" value="yes" required />
        <span>{t.family.consent}</span>
      </label>
      <div>
        <button className="button" type="submit">
          {t.family.create}
        </button>
      </div>
    </form>
  )
}
