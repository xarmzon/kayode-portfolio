import { chapterSlugs } from '../src/content/slugs'

/** Every page on the site, except /cv, which forwards straight to the PDF. */
export const routes = [
  '/',
  '/map',
  '/calendar',
  '/quick',
  ...chapterSlugs.map((slug) => `/trail/${slug}`),
]
