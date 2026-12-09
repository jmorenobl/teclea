'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { isLang, type Lang } from '../../i18n/config.ts'
import { signIn, signOut, signUp } from '../../web/auth.ts'
import { field } from '../../web/form.ts'

function langOf(form: FormData): Lang {
  const lang = field(form, 'lang')
  return isLang(lang) ? lang : 'es'
}

async function origin(): Promise<string> {
  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost'
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}

export async function signInAction(form: FormData): Promise<never> {
  const lang = langOf(form)
  const failure = await signIn(field(form, 'email').trim(), field(form, 'password'))
  if (failure !== null) redirect(`/${lang}/entrar?error=${failure}`)
  redirect(`/${lang}/familia`)
}

export async function signUpAction(form: FormData): Promise<never> {
  const lang = langOf(form)
  const failure = await signUp(field(form, 'email').trim(), field(form, 'password'), `${await origin()}/${lang}/entrar?verificado=1`)
  if (failure !== null) redirect(`/${lang}/registro?error=${failure}`)
  redirect(`/${lang}/registro?enviado=1`)
}

export async function signOutAction(form: FormData): Promise<never> {
  await signOut()
  redirect(`/${langOf(form)}`)
}
