import { site } from '@/content'

type SeoInput = {
  title: string
  description?: string
  path: string
  /** What follows the title: the short name, unless the page says otherwise. */
  suffix?: string
}

/** Share image size, as social sites expect it. */
export const SHARE_SIZE = { width: 1200, height: 630 }

/**
 * Where a route's share image lives: / is home.png, /trail/yalo is
 * trail-yalo.png. `npm run share-images` draws them into public/share.
 */
export function shareImagePath(path: string) {
  return `/share/${path.slice(1).replaceAll('/', '-') || 'home'}.png`
}

/**
 * Per-route title, description, canonical link and share tags for TanStack
 * Router `head()`. Social sites need full URLs, so these start with site.url.
 */
export function seo({
  title,
  description = site.description,
  path,
  suffix = site.shortName,
}: SeoInput) {
  const fullTitle = `${title} · ${suffix}`
  const url = `${site.url}${path}`
  const image = `${site.url}${shareImagePath(path)}`
  return {
    meta: [
      { title: fullTitle },
      { name: 'description', content: description },
      { property: 'og:title', content: fullTitle },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: site.name },
      { property: 'og:url', content: url },
      { property: 'og:image', content: image },
      { property: 'og:image:width', content: String(SHARE_SIZE.width) },
      { property: 'og:image:height', content: String(SHARE_SIZE.height) },
      { property: 'og:image:alt', content: `${fullTitle}. ${description}` },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:image', content: image },
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}
