import type { Metadata } from 'next'
import Link from 'next/link'
import { pick } from '../../../i18n/messages.ts'
import { TopBar } from '../../../ui/TopBar.tsx'
import { pageLang, single } from '../../../web/page-lang.ts'
import { signUpAction } from '../account-actions.ts'

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageLang(params)
  return { title: t.signUp.title }
}

export default async function SignUp({ params, searchParams }: Props) {
  const { lang, t } = await pageLang(params)
  const query = await searchParams
  const error = pick(t.signUp.errors, single(query['error']))
  const sent = single(query['enviado']) === '1'
  return (
    <>
      <TopBar lang={lang} otherLang={t.common.otherLangCode} otherLangLabel={t.common.otherLang} />
      <main className="page stack">
        <h1>{t.signUp.title}</h1>
        {sent ? (
          <p className="notice ok" role="status">
            {t.signUp.sent}
          </p>
        ) : (
          <>
            <p className="lead">{t.signUp.intro}</p>
            {error !== undefined && (
              <p className="notice error" role="alert">
                {error}
              </p>
            )}
            <form className="stack card" action={signUpAction}>
              <input type="hidden" name="lang" value={lang} />
              <label>
                {t.signUp.email}
                <input type="email" name="email" autoComplete="email" required />
              </label>
              <label>
                {t.signUp.password}
                <input type="password" name="password" autoComplete="new-password" minLength={12} required />
              </label>
              <div className="row">
                <button className="button" type="submit">
                  {t.signUp.submit}
                </button>
              </div>
            </form>
          </>
        )}
        <p>
          {t.signUp.haveAccount} <Link href={`/${lang}/entrar`}>{t.signIn.title}</Link>
        </p>
      </main>
    </>
  )
}
