import { useId, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { callLog, languages, phone, site, type ChapterSlug } from '@/content'
import { ChapterLink } from '@/components/chapter-link'
import { useToday } from '@/components/calendar/use-today'
import { calendarColor } from '@/components/calendar/event-popover'
import { searchWork, type SearchResult } from '@/lib/search'
import { useVisited } from '@/lib/visited'
import {
  CalendarTile,
  ClassroomIcon,
  CvIcon,
  FilesIcon,
  RingIcon,
  SearchIcon,
  TerminalIcon,
  ToolkitIcon,
  TrailIcon,
} from './app-icons'

/**
 * KayodeOS on a phone (Android-style): languages as quick-settings tiles,
 * today's agenda, an app grid and "Search my work". Shown on /map below 768px.
 */
export function HomeScreen() {
  const today = useToday()
  const resume = useVisited().at(-1) ?? 'start'
  const current = callLog.filter((e) => e.current)
  const month = today?.toLocaleDateString('en-GB', { month: 'short' }) ?? ''
  const day = today ? String(today.getDate()) : ''

  return (
    <div className="space-y-4">
      <section
        aria-label={phone.home.quickSettings}
        className="rounded-[1.75rem] bg-[rgba(8,16,11,0.72)] p-3.5 ring-1 ring-rule"
      >
        <h2 className="mb-2.5 label text-lime">{phone.home.quickSettings}</h2>
        <ul className="grid grid-cols-2 gap-2">
          {languages.map((l) => (
            <li key={l.name}>
              <ChapterLink
                slug="field"
                className="flex min-h-14 items-center gap-2.5 rounded-[1.25rem] bg-signal px-3.5 text-ink"
              >
                <span className="font-mono text-[0.6875rem] font-bold uppercase">
                  {phone.home.on}
                </span>
                <span className="text-[0.9375rem] font-bold">{l.name}</span>
              </ChapterLink>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-label={phone.home.today}
        className="rounded-[1.75rem] border-2 border-ink bg-paper p-4 text-ink"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[1.375rem]">{phone.home.today}</h2>
          <CalendarTile month={month} day={day} className="size-9 text-[0.4rem]" />
        </div>
        <ul className="mt-3 space-y-3">
          {current.map((e) => (
            <li key={`${e.where}-${e.role}`} className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="w-1 rounded-sm border border-ink"
                style={{ backgroundColor: calendarColor(e) }}
              />
              <Link to="/calendar" className="min-w-0">
                <span className="block text-[0.8125rem] font-bold">
                  {e.role} · {e.where.replace(' Limited', '')}
                </span>
                <span className="block font-mono text-[0.625rem] text-muted-ink uppercase">
                  Since {e.year} · {phone.lock.now}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <nav aria-label="Apps">
        <ul className="grid grid-cols-4 justify-items-center gap-y-4">
          <App label={phone.home.apps.trail} tone="bg-signal" chapter={resume}>
            <TrailIcon className="size-7" />
          </App>
          <li>
            <Link to="/calendar" className="flex flex-col items-center gap-1.5">
              <CalendarTile month={month} day={day} className="size-14 text-[0.6rem]" />
              <AppName>{phone.home.apps.calendar}</AppName>
            </Link>
          </li>
          <li>
            <Link to="/quick" className="flex flex-col items-center gap-1.5">
              <AppTile tone="bg-lime">
                <FilesIcon className="size-7" />
              </AppTile>
              <AppName>{phone.home.apps.files}</AppName>
            </Link>
          </li>
          <App label={phone.home.apps.terminal} tone="bg-ink text-lime" chapter="field">
            <TerminalIcon className="size-7" />
          </App>
          <App label={phone.home.apps.toolkit} tone="bg-paper" chapter="vines">
            <ToolkitIcon className="size-7" />
          </App>
          <App label={phone.home.apps.classroom} tone="bg-white" chapter="campfire">
            <ClassroomIcon className="size-7" />
          </App>
          <li>
            <a href={`mailto:${site.email}`} className="flex flex-col items-center gap-1.5">
              <AppTile tone="bg-signal">
                <RingIcon className="size-7" />
              </AppTile>
              <AppName>{phone.home.apps.ring}</AppName>
            </a>
          </li>
          <li>
            <a href={site.cvPath} className="flex flex-col items-center gap-1.5">
              <AppTile tone="bg-lime">
                <CvIcon className="size-7" />
              </AppTile>
              <AppName>{phone.home.apps.cv}</AppName>
            </a>
          </li>
        </ul>
      </nav>

      <SearchMyWork />
    </div>
  )
}

function App({
  label,
  tone,
  chapter,
  children,
}: {
  label: string
  tone: string
  chapter: ChapterSlug
  children: ReactNode
}) {
  return (
    <li>
      <ChapterLink slug={chapter} className="flex flex-col items-center gap-1.5">
        <AppTile tone={tone}>{children}</AppTile>
        <AppName>{label}</AppName>
      </ChapterLink>
    </li>
  )
}

function AppTile({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-14 items-center justify-center rounded-[24%] border-2 border-ink text-ink ${tone}`}
    >
      {children}
    </span>
  )
}

function AppName({ children }: { children: ReactNode }) {
  return <span className="text-[0.6875rem] font-medium text-paper">{children}</span>
}

function SearchMyWork() {
  const [query, setQuery] = useState('')
  const results = searchWork(query)
  const inputId = useId()
  return (
    <search className="block">
      <label htmlFor={inputId} className="sr-only">
        {phone.home.search}
      </label>
      <div className="flex min-h-14 items-center gap-2.5 rounded-pill bg-paper/95 px-4 text-ink">
        <SearchIcon className="size-5 shrink-0" />
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={phone.home.searchPlaceholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-3 text-[0.9375rem] outline-none placeholder:text-muted-ink"
        />
      </div>
      {query.trim() !== '' && (
        <div aria-live="polite" className="mt-2">
          {results.length > 0 ? (
            <ul className="overflow-hidden rounded-[1.25rem] bg-paper text-ink">
              {results.map((r) => (
                <li
                  key={`${r.title}-${r.detail}`}
                  className="border-b border-[#D3DAC6] last:border-0"
                >
                  <ResultLink result={r} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 text-sm text-muted-dark">{phone.home.noResults}</p>
          )}
        </div>
      )}
    </search>
  )
}

function ResultLink({ result }: { result: SearchResult }) {
  const body = (
    <>
      <span className="block text-sm font-bold">{result.title}</span>
      <span className="block truncate text-xs text-muted-ink">{result.detail}</span>
    </>
  )
  const className = 'block min-h-11 px-4 py-2.5 hover:bg-white'
  return result.target.kind === 'calendar' ? (
    <Link to="/calendar" className={className}>
      {body}
    </Link>
  ) : (
    <ChapterLink slug={result.target.slug} className={className}>
      {body}
    </ChapterLink>
  )
}
