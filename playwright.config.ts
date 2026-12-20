import { defineConfig, devices } from '@playwright/test'

const PORT = 4180

/**
 * Key journeys and accessibility, against the built site. `npm run test:e2e`
 * builds first. Uses the installed Google Chrome, so there is no browser to
 * download.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 20_000,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORT}`, channel: 'chrome', trace: 'retain-on-failure' },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1280, height: 800 },
      },
    },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
  },
})
