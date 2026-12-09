'use server'

import { redirect } from 'next/navigation'
import { isLang, type Lang } from '../../../i18n/config.ts'
import { createProfile, deleteProfile, finishGame, listProfiles, setDailyLimit } from '../../../server/index.ts'
import { requireAdult } from '../../../web/auth.ts'
import { CONSENT_VERSION } from '../../../web/consent.ts'
import { enterDemoSession } from '../../../web/demo.ts'
import { field } from '../../../web/form.ts'
import { playedGameFrom } from '../../../web/played-game.ts'
import { localDay } from '../../../web/today.ts'

function langOf(form: FormData): Lang {
  const lang = field(form, 'lang')
  return isLang(lang) ? lang : 'es'
}

function back(lang: Lang, query: string): never {
  redirect(`/${lang}/familia?${query}`)
}

export async function createProfileAction(form: FormData): Promise<never> {
  const lang = langOf(form)
  const adult = await requireAdult(lang)
  const consentVersion = field(form, 'consent') === 'yes' ? CONSENT_VERSION : null
  const created = await createProfile(adult.backend, { alias: field(form, 'alias'), avatar: field(form, 'avatar'), consentVersion })
  back(lang, created.ok ? 'ok=created' : `error=${created.code}`)
}

export async function deleteProfileAction(form: FormData): Promise<never> {
  const lang = langOf(form)
  const adult = await requireAdult(lang)
  const profileId = field(form, 'profile')
  const listed = await listProfiles(adult.backend)
  const profile = listed.ok ? listed.value.find((p) => p.id === profileId) : undefined
  if (profile === undefined) back(lang, 'error=PERFIL_NO_ENCONTRADO')
  if (field(form, 'confirm').trim().toLowerCase() !== profile.alias.toLowerCase()) back(lang, 'error=CONFIRMACION')
  const deleted = await deleteProfile(adult.backend, profileId)
  back(lang, deleted.ok ? 'ok=deleted' : `error=${deleted.code}`)
}

/** Minutes from the form: empty is no limit; anything but 1 to 600 whole minutes is invalid. */
function limitFrom(text: string): number | null | undefined {
  if (text.trim() === '') return null
  const minutes = Number(text)
  return Number.isInteger(minutes) && minutes >= 1 && minutes <= 600 ? minutes : undefined
}

export async function setLimitAction(form: FormData): Promise<never> {
  const lang = langOf(form)
  const adult = await requireAdult(lang)
  const minutes = limitFrom(field(form, 'minutes'))
  if (minutes === undefined) back(lang, 'error=LIMITE_INVALIDO')
  const saved = await setDailyLimit(adult.backend, field(form, 'profile'), minutes)
  back(lang, saved.ok ? 'ok=limit' : `error=${saved.code}`)
}

/** Saves a finished game; bound on the server to the page's profile and level. */
export async function saveGameAction(lang: Lang, profileId: string, level: string, sent: unknown): Promise<void> {
  const adult = await requireAdult(lang)
  const game = playedGameFrom(sent)
  if (game === null) return
  const now = new Date()
  // Nothing to revalidate: the map and the panel read the session cookie, so they render fresh on
  // every visit; refreshing this page would pick new words under the game being shown.
  await finishGame(adult.backend, profileId, { level, ...game, playedOn: localDay(now), playedAt: now.toISOString() })
}

export async function enterDemoAction(form: FormData): Promise<never> {
  const lang = langOf(form)
  if (!(await enterDemoSession())) redirect(`/${lang}/demo?error=1`)
  redirect(`/${lang}/familia`)
}
