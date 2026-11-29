/** Chapter slugs, in journey order. `/` renders `start`. */
export const chapterSlugs = [
  'start',
  'roots',
  'yalo',
  'penaid',
  'river',
  'garden',
  'field',
  'vines',
  'rings',
  'campfire',
  'mountain',
] as const

export type ChapterSlug = (typeof chapterSlugs)[number]

export function isChapterSlug(value: string): value is ChapterSlug {
  return (chapterSlugs as readonly string[]).includes(value)
}
