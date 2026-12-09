// Genera los PNG de public/icons/ a partir de public/icons/icon.svg con Chromium de Playwright.
// Uso: node scripts/make-icons.ts (solo hace falta al cambiar el icono).
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const svg = readFileSync('public/icons/icon.svg', 'utf8')
const browser = await chromium.launch()
const page = await browser.newPage()
const sizes: { file: string; size: number; padding: number }[] = [
  { file: 'icon-192.png', size: 192, padding: 0 },
  { file: 'icon-512.png', size: 512, padding: 0 },
  { file: 'maskable-512.png', size: 512, padding: 56 },
  { file: 'apple-touch-icon.png', size: 180, padding: 0 },
]
for (const { file, size, padding } of sizes) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(
    `<body style="margin:0;background:#2449c9"><div style="padding:${String(padding)}px;width:${String(size)}px;height:${String(size)}px;box-sizing:border-box">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></body>`,
  )
  await page.screenshot({ path: `public/icons/${file}`, omitBackground: padding === 0 })
}
await browser.close()
