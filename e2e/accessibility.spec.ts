import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { routes } from './routes'

// Calm mode: every page in its finished state, with nothing mid-fade.
test.use({ contextOptions: { reducedMotion: 'reduce' } })

for (const path of routes) {
  test(`${path} has no accessibility problems, sideways scroll or browser errors`, async ({
    page,
  }) => {
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const { violations } = await new AxeBuilder({ page }).analyze()
    const problems = violations.map(
      (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
    )
    expect.soft(problems).toEqual([])
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect.soft(extra).toBeLessThanOrEqual(0)
    expect.soft(errors).toEqual([])
  })
}
