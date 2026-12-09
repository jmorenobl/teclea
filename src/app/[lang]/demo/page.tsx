import type { Metadata } from 'next'
import { TopBar } from '../../../ui/TopBar.tsx'
import { pageLang, single } from '../../../web/page-lang.ts'
import { enterDemoAction } from '../familia/actions.ts'

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageLang(params)
  return { title: t.demo.title }
}

export default async function Demo({ params, searchParams }: Props) {
  const { lang, t } = await pageLang(params)
  const failed = single((await searchParams)['error']) !== undefined
  return (
    <>
      <TopBar lang={lang} otherLang={t.common.otherLangCode} otherLangLabel={t.common.otherLang} />
      <main className="page stack">
        <h1>{t.demo.title}</h1>
        <p className="lead">{t.demo.intro}</p>
        {failed && (
          <p className="notice error" role="alert">
            {t.demo.unavailable}
          </p>
        )}
        <form action={enterDemoAction}>
          <input type="hidden" name="lang" value={lang} />
          <button className="button big" type="submit">
            {t.demo.enter}
          </button>
        </form>
      </main>
    </>
  )
}
