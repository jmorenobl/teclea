import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

/** No automatic accessibility violations (WCAG 2.2 AA) on the page as it is now. */
export async function expectAccessible(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(results.violations.map((v) => `${v.id}: ${v.help} (${String(v.nodes.length)})`)).toEqual([])
}
