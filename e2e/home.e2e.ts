import { expect, test } from '@playwright/test'
import { expectAccessible } from './a11y.ts'

test('la portada lleva al idioma del navegador y es accesible', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/es$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Aprende a escribir con todos los dedos')
  await expectAccessible(page)
})
