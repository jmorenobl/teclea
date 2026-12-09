import { expect, type Locator, type Page } from '@playwright/test'
import { linkInFirstEmailTo, uniqueEmail } from './local-backend.ts'

/** Signs up a new adult through the pages, confirms the email and signs in: ends on the family page. */
export async function newSignedInAdult(page: Page, name: string): Promise<string> {
  const email = uniqueEmail(name)
  const password = 'una-clave-larga-de-prueba'
  await page.goto('/es/registro')
  await page.getByLabel('Tu correo electrónico').fill(email)
  await page.getByLabel('Contraseña (12 caracteres o más)').fill(password)
  await page.getByRole('button', { name: 'Crear la cuenta' }).click()
  await expect(page.getByRole('main').getByRole('status')).toContainText('Te hemos enviado un correo')
  await page.goto(await linkInFirstEmailTo(email))
  await page.getByLabel('Correo electrónico').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tu familia')
  return email
}

/** Creates a profile from the family page, with consent. */
export async function createProfile(page: Page, alias: string, avatar: string): Promise<void> {
  await page.getByLabel('Alias (no hace falta su nombre real)').fill(alias)
  await page.getByRole('radio', { name: avatar }).check()
  await page.getByRole('checkbox', { name: /Soy su madre, padre o tutor legal/ }).check()
  await page.getByRole('button', { name: 'Crear el perfil' }).click()
  await expect(page.getByRole('main').getByRole('status')).toHaveText('Perfil creado.')
}

/** The text of the game still to type, as the game shows it. */
export async function gameText(page: Page): Promise<string> {
  return (await page.locator('.text-line').textContent()) ?? ''
}

/** Sends one key press to the game area, as the browser would (event.key). */
export async function pressKey(page: Page, key: string): Promise<void> {
  await page.getByRole('region', { name: /Zona de juego/ }).dispatchEvent('keydown', { key, bubbles: true })
}

/**
 * A world's section of the level map, found by its heading. Not by its region role and name: in
 * Playwright's Firefox, that lookup followed by axe crashes the page (only in the test browser).
 */
export function world(page: Page, number: string): Locator {
  return page.locator('section.world').filter({ has: page.getByRole('heading', { name: new RegExp(`^Mundo ${number}:`) }) })
}
