import { lazy, Suspense } from 'react'
import { Link } from '@tanstack/react-router'
import {
  callLog,
  chapterPath,
  getNeighbours,
  chipRows,
  classroom,
  hero,
  languages,
  lines,
  ring,
  river,
  site,
  tools,
  type Chapter,
} from '@/content'
import { Button } from '@/components/ui/button'
import { ChapterLink } from '@/components/chapter-link'
import { WorldBackdrop } from '@/components/world/world-backdrop'
import { ScrollCable } from '@/components/scroll-cable'
import { OsWindow } from '@/components/os-window'
import { LineWindow } from '@/components/line-window'
import { DialToneToggle } from '@/components/dial-tone-toggle'
import { promotionLabel } from '@/components/calendar/timeline'
import { NowBadge } from '@/components/now-badge'

// Widgets that live on one chapter each load on their own. Their HTML is
// prerendered, so they show at first paint; other chapters skip their code.
const PatchPanel = lazy(() =>
  import('@/components/patch-panel/patch-panel').then((m) => ({ default: m.PatchPanel })),
)
const HoldToDial = lazy(() =>
  import('@/components/hold-to-dial').then((m) => ({ default: m.HoldToDial })),
)
const RiverLauncher = lazy(() =>
  import('@/components/river/river-launcher').then((m) => ({ default: m.RiverLauncher })),
)

/**
 * A chapter: its world fixed behind, its content in a KayodeOS window, and the
 * trail links below. Without JavaScript this is still a complete, readable page.
 */
export function ChapterPage({ chapter }: { chapter: Chapter }) {
  // By slug: after hydration the loader data is a copy, not the same object.
  const { prev, next } = getNeighbours(chapter.slug)
  const line = lines.find((l) => l.chapter === chapter.slug)

  return (
    <main id="content" className="mx-auto max-w-5xl gutter py-12 md:py-20">
      <WorldBackdrop slug={chapter.slug} />
      <ScrollCable next={next} />
      {line ? (
        <LineWindow line={line} />
      ) : (
        <OsWindow title={`${chapter.number} · ${chapter.title}`} route={chapterPath(chapter.slug)}>
          <div className="p-6 md:p-10">
            <ChapterBody chapter={chapter} />
          </div>
        </OsWindow>
      )}
      <nav
        aria-label="Chapters"
        className="mt-6 flex justify-between gap-4 rounded-pill bg-ink/90 px-5 label ring-1 ring-rule"
      >
        {prev ? (
          <ChapterLink slug={prev.slug} className="py-3 hover:text-lime">
            ← {prev.number} {prev.title}
          </ChapterLink>
        ) : (
          <span />
        )}
        {next && (
          <ChapterLink slug={next.slug} className="py-3 text-right hover:text-lime">
            {next.number} {next.title} →
          </ChapterLink>
        )}
      </nav>
    </main>
  )
}

function ChapterBody({ chapter }: { chapter: Chapter }) {
  switch (chapter.slug) {
    case 'start':
    case 'roots':
      return (
        <section className="mt-4">
          <p className="max-w-2xl text-muted-dark">{hero.kicker}</p>
          <h1 className="mt-4 font-display text-h1">{hero.heading}</h1>
          <p className="mt-6 max-w-2xl">{hero.sub}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              className="min-h-11 rounded-pill px-6"
              render={<Link to="/trail/$chapter" params={{ chapter: 'roots' }} />}
            >
              {hero.actions.primary}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="min-h-11 rounded-pill px-6"
              render={<a href={site.cvPath} />}
            >
              {hero.actions.secondary}
            </Button>
          </div>
          <div className="mt-4">
            <DialToneToggle />
          </div>
          {chapter.slug === 'roots' && (
            <Suspense fallback={null}>
              <PatchPanel />
            </Suspense>
          )}
        </section>
      )
    case 'yalo':
    case 'penaid':
    case 'garden':
      // Rendered by LineWindow in ChapterPage.
      return null
    case 'river':
      return (
        <section className="mt-4">
          <h1 className="font-display text-h2">{river.heading}</h1>
          <p className="mt-3 max-w-2xl text-muted-dark">{river.intro}</p>
          <div className="mt-6">
            <Suspense fallback={null}>
              <RiverLauncher />
            </Suspense>
          </div>
        </section>
      )
    case 'field':
      return (
        <section className="mt-4">
          <h1 className="font-display text-h2">Four languages, and what each was used for.</h1>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {languages.map((lang) => (
              <article key={lang.name} className="min-w-0 rounded-xl bg-panel p-6 shadow-window">
                <h2 className="font-display text-2xl">{lang.name}</h2>
                <p className="mt-1 label text-muted-dark">{lang.usedAt.join(' · ')}</p>
                <ul className="mt-4 list-disc space-y-1 pl-5">
                  {lang.uses.map((use) => (
                    <li key={use}>{use}</li>
                  ))}
                </ul>
                <pre className="mt-4 overflow-x-auto font-mono text-sm text-lime">
                  <code>{lang.snippet}</code>
                </pre>
              </article>
            ))}
          </div>
        </section>
      )
    case 'vines':
      return (
        <section className="mt-4">
          <h1 className="font-display text-h2">The toolkit, each with its use.</h1>
          <dl className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {tools.map((tool) => (
              <div key={tool.name}>
                <dt className="font-semibold">{tool.name}</dt>
                <dd className="text-muted-dark">{tool.use}</dd>
              </div>
            ))}
          </dl>
          {chipRows.map((row) => (
            <div key={row.label} className="mt-6">
              <h2 className="label text-lime">{row.label}</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {row.chips.map((chip) => (
                  <li key={chip} className="rounded-pill border px-3 py-1 text-sm">
                    {chip}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )
    case 'rings':
      return (
        <section className="mt-4">
          <h1 className="font-display text-h2">{chapter.title}</h1>
          <ol className="mt-8 space-y-5">
            {callLog.map((entry) => (
              <li
                key={`${entry.year}-${entry.where}-${entry.role}`}
                className="grid gap-1 sm:grid-cols-[5rem_1fr]"
              >
                <span className="font-mono text-lime">{entry.year}</span>
                <span>
                  <strong>{entry.where}</strong> · {entry.role}
                  {entry.promotedFrom && (
                    <span className="ml-2 label text-lime">{promotionLabel(entry)}</span>
                  )}
                  {entry.current && <NowBadge />}
                  <br />
                  <span className="text-muted-dark">{entry.line}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link to="/calendar" className="mt-8 inline-block py-3 underline">
            Open the Career Calendar
          </Link>
        </section>
      )
    case 'campfire':
      return (
        <section className="mt-4">
          <h1 className="font-display text-h2">{classroom.heading}</h1>
          <ul className="mt-8 space-y-5">
            {classroom.items.map((item) => (
              <li key={item.title}>
                <h2 className="font-semibold">{item.title}</h2>
                <p className="text-muted-dark">{item.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6">Foundation: {classroom.foundation}</p>
        </section>
      )
    case 'mountain':
      return (
        <section className="mt-4">
          <h1 className="font-display text-h2">{ring.heading}</h1>
          <p className="mt-4">
            <a href={`mailto:${site.email}`} className="underline">
              {site.email}
            </a>
          </p>
          <div className="mt-8">
            <Suspense fallback={null}>
              <HoldToDial />
            </Suspense>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              variant="secondary"
              className="min-h-11 rounded-pill px-6"
              render={<a href={site.cvPath} />}
            >
              {ring.actions.cv}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="min-h-11 rounded-pill px-6"
              render={<a href={site.social.github} />}
            >
              GitHub
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="min-h-11 rounded-pill px-6"
              render={<a href={site.social.linkedin} />}
            >
              LinkedIn
            </Button>
          </div>
        </section>
      )
  }
}
