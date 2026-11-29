import { callLog, chapters, chipRows, languages, tools, type ChapterSlug } from '@/content'

/** Where a result leads: a chapter on the trail, or the Career Calendar. */
export type SearchTarget = { kind: 'chapter'; slug: ChapterSlug } | { kind: 'calendar' }

export type SearchResult = {
  title: string
  detail: string
  target: SearchTarget
}

type Entry = SearchResult & { text: string }

const normalise = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** Everything on the site worth finding, built once from content. */
const index: Entry[] = [
  ...chapters.map((c) => ({
    title: `${c.number} ${c.title}`,
    detail: c.place,
    target: { kind: 'chapter', slug: c.slug } as const,
    text: [c.title, c.place, c.summary, c.world, c.mapNote].join(' '),
  })),
  ...callLog.map((e) => ({
    title: `${e.role} · ${e.where.replace(' Limited', '')}`,
    detail: `${e.year} · ${e.line}`,
    target: { kind: 'calendar' } as const,
    text: [
      e.role,
      e.promotedFrom?.role ?? '',
      e.where,
      e.line,
      String(e.year),
      e.end ? String(e.end) : '',
    ].join(' '),
  })),
  ...languages.map((l) => ({
    title: l.name,
    detail: l.usedAt.join(' · '),
    target: { kind: 'chapter', slug: 'field' } as const,
    text: [l.name, ...l.usedAt, ...l.uses].join(' '),
  })),
  ...tools.map((t) => ({
    title: t.name,
    detail: t.use,
    target: { kind: 'chapter', slug: 'vines' } as const,
    text: [t.name, t.use].join(' '),
  })),
  ...chipRows.flatMap((row) =>
    row.chips.map((chip) => ({
      title: chip,
      detail: row.label,
      target: { kind: 'chapter', slug: 'vines' } as const,
      text: [chip, row.label].join(' '),
    })),
  ),
].map((e) => ({ ...e, text: normalise(e.text) }))

/**
 * Finds everything matching every word of `query`, best matches first:
 * a title that starts with the query, then a title that contains it.
 */
export function searchWork(query: string, limit = 8): SearchResult[] {
  const words = normalise(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const q = words.join(' ')
  const score = (e: Entry) => {
    const title = normalise(e.title)
    return title.startsWith(q) ? 0 : title.includes(q) ? 1 : 2
  }
  return index
    .filter((e) => words.every((w) => e.text.includes(w)))
    .sort((a, b) => score(a) - score(b))
    .slice(0, limit)
    .map(({ title, detail, target }) => ({ title, detail, target }))
}
