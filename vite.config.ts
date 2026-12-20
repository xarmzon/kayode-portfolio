import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import { site } from './src/content/site.ts'
import { chapterSlugs } from './src/content/slugs.ts'

/** Left out of the sitemap: /cv only forwards to the PDF, and /trail/start repeats the home page. */
const notListed = ['/cv', '/trail/start']

/** Every route ships as static HTML. */
const pages = [
  '/',
  '/map',
  '/calendar',
  '/quick',
  '/cv',
  ...chapterSlugs.map((slug) => `/trail/${slug}`),
].map((path) => ({ path, sitemap: { exclude: notListed.includes(path) } }))

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tailwindcss(),
    tanstackStart({
      prerender: { enabled: true, crawlLinks: false, failOnError: true },
      sitemap: { enabled: true, host: site.url },
      pages,
    }),
    viteReact(),
  ],
})
