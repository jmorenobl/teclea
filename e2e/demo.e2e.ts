import { expect, test } from '@playwright/test'
import { expectAccessible } from './a11y.ts'
import { world } from './family.ts'

// The demo is one family for everyone and each entry seeds it again: two browsers entering at the
// same time would delete each other's profile, so it runs in one of them.
test.skip(({ browserName }) => browserName !== 'chromium', 'Una sola familia de demostración para todos')

test('el jurado entra en la demostración sin registrarse y ve a Leo en el mundo 2', async ({ page }) => {
  await page.goto('/es')
  await page.getByRole('link', { name: 'Probar sin registrarse' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Familia de demostración')
  await expectAccessible(page)
  await page.getByRole('button', { name: 'Entrar en la demostración' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tu familia')
  await expect(page.locator('.alias')).toHaveText(['Leo'])
  await page.getByRole('link', { name: 'Jugar' }).click()
  await expect(world(page, '2').getByRole('link', { name: 'Nivel 1' })).toBeVisible()
  await expect(page.getByText('Nivel 2 (cerrado)').first()).toBeVisible()
  await expectAccessible(page)
})
