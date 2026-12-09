import type { Metadata } from 'next'
import Link from 'next/link'
import { pick } from '../../../i18n/messages.ts'
import { TopBar } from '../../../ui/TopBar.tsx'
import { pageLang, single } from '../../../web/page-lang.ts'
import { signInAction } from '../account-actions.ts'

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageLang(params)
  return { title: t.signIn.title }
}

export default async function SignIn({ params, searchParams }: Props) {
  const { lang, t } = await pageLang(params)
  const query = await searchParams
  const error = pick(t.signIn.errors, single(query['error']))
  return (
    <>
      <TopBar lang={lang} otherLang={t.common.otherLangCode} otherLangLabel={t.common.otherLang} />
      <main className="page stack">
        <h1>{t.signIn.title}</h1>
        {single(query['verificado']) === '1' && <p className="notice ok">{t.signIn.verified}</p>}
        {error !== undefined && (
          <p className="notice error" role="alert">
            {error}
          </p>
        )}
        <form className="stack card" action={signInAction}>
          <input type="hidden" name="lang" value={lang} />
          <label>
            {t.signIn.email}
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <label>
            {t.signIn.password}
            <input type="password" name="password" autoComplete="current-password" required />
          </label>
          <div className="row">
            <button className="button" type="submit">
              {t.signIn.submit}
            </button>
          </div>
        </form>
        <p>
          {t.signIn.noAccount} <Link href={`/${lang}/registro`}>{t.home.signUp}</Link>
        </p>
      </main>
    </>
  )
}
