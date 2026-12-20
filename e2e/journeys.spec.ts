import { expect, test, type Page } from '@playwright/test'

/** The CV is stood in for, so these tests do not depend on Google Drive. */
async function standInCv(page: Page, answer: 'ok' | 'fail', ready = Promise.resolve()) {
  const calls = { count: 0, answer }
  await page.route('**/cv.pdf', async (route) => {
    calls.count++
    await ready
    if (calls.answer === 'fail') return route.abort()
    return route.fulfill({ contentType: 'application/pdf', body: '%PDF-1.7 stand-in' })
  })
  return calls
}

/** Opens a page and waits until its buttons work. */
async function open(page: Page, path: string) {
  const response = await page.goto(path)
  await page.waitForLoadState('networkidle')
  return response
}

test.describe('calm mode', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('the trail can be walked with the keyboard alone', async ({ page }) => {
    await open(page, '/trail/start')
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
    await page.keyboard.press('Enter')
    const next = page.locator('#content a[href="/trail/roots"]').first()
    await expect(next).toBeAttached()
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab')
      if (await next.evaluate((link) => link === document.activeElement)) break
    }
    await expect(next).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/trail\/roots$/)
    await expect(page.locator('h1')).toBeVisible()
  })

  test('reduced motion turns off the boot and the motion styles', async ({ page }) => {
    await page.goto('/')
    const classes = await page.evaluate(() => [...document.documentElement.classList])
    expect(classes).not.toContain('boot')
    expect(classes).not.toContain('motion')
  })

  test('/quick shows the facts and the CV without scrolling', async ({ page }) => {
    await open(page, '/quick')
    await expect(page.locator('h1')).toBeInViewport({ ratio: 1 })
    await expect(page.getByText('Open to a new role or freelance work')).toBeInViewport()
    await expect(page.getByRole('link', { name: 'Download CV' })).toBeInViewport({ ratio: 1 })
  })

  test('the phone lock screen opens with a tap and stays open', async ({ page, isMobile }) => {
    await open(page, '/')
    const lock = page.getByRole('dialog', { name: 'KayodeOS lock screen' })
    if (!isMobile) {
      await expect(lock).toBeHidden()
      return
    }
    await expect(lock).toBeVisible()
    await page.getByRole('button', { name: /Place your call/ }).tap()
    await expect(lock).toBeHidden()
    await expect(page.locator('#content')).toBeFocused()
    await page.reload()
    await expect(lock).toBeHidden()
  })
})

test('many clicks on the CV make one download', async ({ page }) => {
  // The CV arrives only after the last click, however slow the computer is.
  let arrive = () => {}
  const calls = await standInCv(page, 'ok', new Promise((resolve) => (arrive = resolve)))
  await open(page, '/quick')
  let downloads = 0
  page.on('download', () => downloads++)
  const download = page.waitForEvent('download')
  const link = page.getByRole('link', { name: 'Download CV' })
  for (let i = 0; i < 4; i++) await link.click()
  await expect(page.getByText('Getting the CV…')).toBeVisible()
  arrive()
  expect((await download).suggestedFilename()).toBe('Kayode_Samson_Adelola_CV.pdf')
  await expect(page.getByText('The CV is here.')).toBeVisible()
  expect(calls.count).toBe(1)
  expect(downloads).toBe(1)
})

test('a failed CV download says so and can be tried again', async ({ page }) => {
  const calls = await standInCv(page, 'fail')
  await open(page, '/quick')
  await page.getByRole('link', { name: 'Download CV' }).click()
  await expect(page.getByText('The CV did not arrive.')).toBeVisible()
  calls.answer = 'ok'
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByText('The CV is here.')).toBeVisible()
})

test('an unknown address answers 404 with a way back', async ({ page }) => {
  const response = await open(page, '/no-such-page')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Nobody picks up here.' })).toBeVisible()
  await expect(page.locator('#content a[href="/"]').first()).toBeVisible()
})

for (const path of ['/quick', '/trail/yalo', '/trail/penaid']) {
  test(`${path} stays still while it loads, even when the fonts are late`, async ({ page }) => {
    await page.route('**/*.woff2', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      await route.continue()
    })
    await page.addInitScript(() => {
      const shift = { total: 0 }
      Object.assign(window, { shift })
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) shift.total += (entry as unknown as Shift).value
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto(path)
    // Long enough for the fonts to arrive and the line to go LIVE.
    await page.waitForTimeout(4000)
    const total = await page.evaluate(() => (window as unknown as { shift: Total }).shift.total)
    expect(total).toBeLessThan(0.05)
  })
}

type Shift = { value: number }
type Total = { total: number }

test('every icon the pages ask for exists', async ({ page, request }) => {
  await page.goto('/quick')
  const icons = await page
    .locator('link[rel*="icon"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
  expect(icons).toHaveLength(3)
  for (const icon of icons) expect((await request.get(icon)).status(), icon).toBe(200)
})

test('search engines get the rules and a list of pages that all open', async ({ request }) => {
  const robots = await request.get('/robots.txt')
  expect(await robots.text()).toContain('Allow: /')
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
  expect(paths).toHaveLength(14)
  for (const path of paths) expect((await request.get(path)).status(), path).toBe(200)
})
