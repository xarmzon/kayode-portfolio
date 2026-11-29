import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { chapterSlugs } from '@/content'
import { WorldBackdrop } from './world-backdrop'

describe('WorldBackdrop', () => {
  it.each(chapterSlugs)('%s draws its world in layers, under the 25 KB budget', (slug) => {
    const html = renderToStaticMarkup(<WorldBackdrop slug={slug} />)
    expect(html).toContain('aria-hidden="true"')
    expect(html.match(/data-depth="/g)?.length ?? 0).toBeGreaterThanOrEqual(1)
    expect(new TextEncoder().encode(html).length).toBeLessThan(25 * 1024)
  })
})
