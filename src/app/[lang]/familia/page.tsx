import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { TopBar } from '../../../ui/TopBar.tsx'
import { currentAdult } from '../../../web/auth.ts'
import { pageLang } from '../../../web/page-lang.ts'
import { signOutAction } from '../account-actions.ts'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageLang(params)
  return { title: t.family.title }
}

export default async function Family({ params }: Props) {
  const { lang, t } = await pageLang(params)
  const adult = await currentAdult()
  if (adult === null) redirect(`/${lang}/entrar`)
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
      </main>
    </>
  )
}
