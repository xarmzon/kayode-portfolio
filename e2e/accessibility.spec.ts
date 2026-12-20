import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { routes } from './routes'

// Calm mode: every page in its finished state, with nothing mid-fade.
test.use({ contextOptions: { reducedMotion: 'reduce' } })

for (const path of routes) {
  test(`${path} has no accessibility problems`, async ({ page }) => {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const { violations } = await new AxeBuilder({ page }).analyze()
    const problems = violations.map(
      (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
    )
    expect(problems).toEqual([])
  })

  test(`${path} does not scroll sideways`, async ({ page }) => {
    await page.goto(path)
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(extra).toBeLessThanOrEqual(0)
  })
}
