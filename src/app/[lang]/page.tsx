import Link from 'next/link'
import { TopBar } from '../../ui/TopBar.tsx'
import { pageLang } from '../../web/page-lang.ts'

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageLang(params)
  return (
    <>
      <TopBar lang={lang} otherLang={t.common.otherLangCode} otherLangLabel={t.common.otherLang} />
      <main className="page stack">
        <h1>{t.home.tagline}</h1>
        <p className="lead">{t.home.forKids}</p>
        <div className="card stack">
          <div className="row">
            <Link className="button big" href={`/${lang}/demo`}>
              {t.home.demo}
            </Link>
          </div>
          <p className="muted">{t.home.demoHint}</p>
        </div>
        <div className="row">
          <Link className="button secondary" href={`/${lang}/entrar`}>
            {t.home.signIn}
          </Link>
          <Link className="button secondary" href={`/${lang}/registro`}>
            {t.home.signUp}
          </Link>
        </div>
      </main>
    </>
  )
}
