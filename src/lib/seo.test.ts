import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { chapterSlugs, site } from '@/content'
import { SHARE_SIZE, seo, shareImagePath } from './seo'

const routes = [
  '/',
  '/map',
  '/calendar',
  '/quick',
  '/cv',
  ...chapterSlugs.map((slug) => `/trail/${slug}`),
]

describe('share images', () => {
  it.each(routes)('%s has one at the right size', (path) => {
    const file = `public${shareImagePath(path)}`
    expect(existsSync(file), `${file} is missing: run npm run share-images`).toBe(true)
    const png = readFileSync(file)
    expect(png.readUInt32BE(16)).toBe(SHARE_SIZE.width)
    expect(png.readUInt32BE(20)).toBe(SHARE_SIZE.height)
    expect(png.length).toBeLessThan(300 * 1024) // some apps skip bigger images
  })
})

describe('seo', () => {
  it('uses full URLs, which social sites need', () => {
    const { meta, links } = seo({ title: 'Map', path: '/map' })
    expect(meta).toContainEqual({ property: 'og:image', content: `${site.url}/share/map.png` })
    expect(meta).toContainEqual({ property: 'og:url', content: `${site.url}/map` })
    expect(links).toEqual([{ rel: 'canonical', href: `${site.url}/map` }])
  })
})

describe('robots.txt', () => {
  it('points at the sitemap on the current address', () => {
    const robots = readFileSync('public/robots.txt', 'utf8')
    expect(robots).toContain(`Sitemap: ${site.url}/sitemap.xml`)
  })
})
