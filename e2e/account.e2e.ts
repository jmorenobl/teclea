import { expect, test } from '@playwright/test'
import { expectAccessible } from './a11y.ts'
import { isLocal, linkInFirstEmailTo, uniqueEmail } from './local-backend.ts'

test.skip(!isLocal, 'El correo de verificación solo se lee en el backend local')

test('un adulto se registra, confirma su correo, entra y sale', async ({ page }) => {
  const email = uniqueEmail('marta')
  const password = 'una-clave-larga-de-prueba'

  await page.goto('/es/registro')
  await expectAccessible(page)
  await page.getByLabel('Tu correo electrónico').fill(email)
  await page.getByLabel('Contraseña (12 caracteres o más)').fill(password)
  await page.getByRole('button', { name: 'Crear la cuenta' }).click()
  await expect(page.getByRole('main').getByRole('status')).toContainText('Te hemos enviado un correo')

  await page.goto('/es/entrar')
  await page.getByLabel('Correo electrónico').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('main').getByRole('alert')).toContainText('confirma tu correo')

  await page.goto(await linkInFirstEmailTo(email))
  await expect(page.getByText('Correo confirmado')).toBeVisible()
  await expectAccessible(page)

  await page.getByLabel('Correo electrónico').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tu familia')
  await expect(page.getByText(email)).toBeVisible()
  await expectAccessible(page)

  await page.getByRole('button', { name: 'Salir' }).click()
  await expect(page).toHaveURL(/\/es$/)
  await page.goto('/es/familia')
  await expect(page).toHaveURL(/\/es\/entrar$/)
})

test('una contraseña equivocada no entra', async ({ page }) => {
  await page.goto('/es/entrar')
  await page.getByLabel('Correo electrónico').fill(uniqueEmail('nadie'))
  await page.getByLabel('Contraseña').fill('no-es-la-clave-buena')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('main').getByRole('alert')).toHaveText('El correo o la contraseña no son correctos.')
})
