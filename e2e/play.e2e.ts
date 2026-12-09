import { expect, test } from '@playwright/test'
import { expectAccessible } from './a11y.ts'
import { createProfile, gameText, newSignedInAdult, pressKey, world } from './family.ts'
import { isLocal } from './local-backend.ts'

test.skip(!isLocal, 'Crea cuentas con el correo del backend local')

test('un perfil juega el nivel 1-1, lo supera y lo ve en el mapa y en el panel', async ({ page }) => {
  await newSignedInAdult(page, 'marta')
  await createProfile(page, 'Lucía', 'Zorro')
  await expectAccessible(page)

  await page.getByRole('link', { name: 'Jugar' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Mapa de Lucía')
  await expect(world(page, '1').getByText('Nivel 2 (cerrado)')).toBeVisible()
  await expectAccessible(page)

  await page.getByRole('link', { name: 'Nivel 1' }).first().click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mundo 1 · Nivel 1')
  await expect(page.getByRole('region', { name: /Zona de juego/ })).toBeFocused()
  await expectAccessible(page)

  const text = await gameText(page)
  expect(text).toMatch(/^[asdfg ]+$/)
  await page.keyboard.type(text, { delay: 5 })

  await expect(page.getByRole('heading', { name: '¡Superado!' })).toBeVisible()
  await expect(page.getByLabel('3 estrellas de 3')).toBeVisible()
  await expectAccessible(page)

  await page.getByRole('link', { name: 'Volver al mapa' }).click()
  await expect(page.getByRole('link', { name: 'Nivel 2' }).first()).toBeVisible()
  await expect(page.getByLabel('3 estrellas de 3').first()).toBeVisible()

  await page.goto(page.url().replace(/\/?$/, '/panel'))
  await expect(page.getByText('Va en el nivel: 1-2')).toBeVisible()
  await expectAccessible(page)
})

test('una tilde ante una letra que no la lleva cuenta como fallo, y Mayúsculas sola no cuenta', async ({ page }) => {
  await newSignedInAdult(page, 'rosa')
  await createProfile(page, 'Bea', 'Gato')
  await page.getByRole('link', { name: 'Jugar' }).click()
  await page.getByRole('link', { name: 'Nivel 1' }).first().click()

  const text = await gameText(page)
  const [first = '', ...rest] = Array.from(text)
  await pressKey(page, 'Shift')
  await pressKey(page, 'Dead')
  await pressKey(page, first)
  await expect(page.locator('.text-line .done')).toHaveText('')
  await pressKey(page, first)
  await expect(page.locator('.text-line .done')).toHaveText(first)
  for (const char of rest) await pressKey(page, char)

  await expect(page.getByText(/\d+ %/)).toBeVisible()
  const accuracy = Number((await page.getByText(/\d+ %/).textContent())?.replace(/\D/g, ''))
  expect(accuracy).toBe(Math.floor((text.length * 100) / (text.length + 1)))
})

test('el bloqueo de mayúsculas avisa y no cuenta', async ({ page }) => {
  await newSignedInAdult(page, 'ana')
  await createProfile(page, 'Pablo', 'Oso')
  await page.getByRole('link', { name: 'Jugar' }).click()
  await page.getByRole('link', { name: 'Nivel 1' }).first().click()

  // Headless browsers do not keep a Caps Lock state: the event says it is on, as the real one would.
  const first = Array.from(await gameText(page))[0] ?? ''
  await page.getByRole('region', { name: /Zona de juego/ }).dispatchEvent('keydown', { key: first.toUpperCase(), modifierCapsLock: true, bubbles: true })
  await expect(page.getByRole('main').getByRole('alert')).toContainText('bloqueo de mayúsculas')
  await expect(page.locator('.text-line .done')).toHaveText('')
})
