import type { MouseEvent } from 'react'
import { chapters, finale, languages, lines, site } from '@/content'
import { OsWindow } from '@/components/os-window'
import { useCallLog } from '@/lib/call-log'
import { formatDuration, useCallSeconds } from '@/lib/call-timer'
import { replayCall } from '@/lib/replay'
import { useVisited } from '@/lib/visited'

/**
 * Chapter 10's finale: the visitor's own call log. Lines connected (line
 * chapters visited), packets sent down the river, languages plugged in,
 * chapters visited and time on the line, with Ring the line, Download CV and
 * Replay. Counts show once the browser knows them; prerendered, they read "—".
 */
export function FinaleCard() {
  const log = useCallLog()
  const visited = useVisited()
  const seconds = useCallSeconds()
  const known = log !== null

  const lineChapters = new Set(lines.map((l) => l.chapter))
  const linesConnected = visited.filter((slug) => lineChapters.has(slug)).length

  const rows = [
    { label: finale.lines, value: `${linesConnected} / ${lines.length}` },
    { label: finale.packets, value: String(log?.packets ?? 0) },
    { label: finale.languages, value: `${log?.languages.length ?? 0} / ${languages.length}` },
    { label: finale.chapters, value: `${visited.length} / ${chapters.length}` },
    { label: finale.time, value: formatDuration(seconds) },
  ]

  function replay(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault()
    replayCall()
  }

  return (
    <OsWindow title={finale.title} route="/trail/mountain" tone="lime" className="mt-10">
      <div className="p-5 md:p-7">
        <p className="text-[#36423A]">{finale.intro}</p>
        <dl className="mt-4 divide-y-[1.5px] divide-dashed divide-ink/20">
          {rows.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-4 py-2">
              <dt className="label text-muted-ink">{r.label}</dt>
              <dd className="font-display text-2xl tabular-nums">{known ? r.value : '—'}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href={`mailto:${site.email}`}
            className="inline-flex min-h-11 items-center rounded-pill bg-ink px-5 font-bold text-paper hover:bg-panel"
          >
            {finale.ring}
          </a>
          <a
            href={site.cvPath}
            className="inline-flex min-h-11 items-center rounded-pill border-2 border-ink px-5 font-bold hover:bg-white/40"
          >
            {finale.cv}
          </a>
          {/* A plain link home without JavaScript; with it, the whole call starts over. */}
          <a
            href="/"
            onClick={replay}
            className="inline-flex min-h-11 items-center gap-2 rounded-pill border-2 border-ink px-5 font-bold hover:bg-white/40"
          >
            <span aria-hidden="true">↻</span> {finale.replay}
          </a>
        </div>
      </div>
    </OsWindow>
  )
}
