import { expect, test } from '@playwright/test'

test('la app es instalable: manifiesto con iconos y pantalla completa', async ({ page, request }) => {
  await page.goto('/es')
  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(href).toBe('/manifest.webmanifest')
  const manifest = (await (await request.get('/manifest.webmanifest')).json()) as { display: string; icons: { src: string; sizes: string }[] }
  expect(manifest.display).toBe('fullscreen')
  for (const icon of manifest.icons) {
    const answer = await request.get(icon.src)
    expect(answer.status(), icon.src).toBe(200)
    expect(answer.headers()['content-type']).toBe('image/png')
  }
})
