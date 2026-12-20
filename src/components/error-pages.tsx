import { useEffect, type ReactNode } from 'react'
import { useLocation, type ErrorComponentProps } from '@tanstack/react-router'
import { errorPages, site } from '@/content'
import { OsWindow } from '@/components/os-window'

/*
 * The page for a wrong address and the page for a crash. Everything here is
 * in the main bundle and drawn inline on purpose: a crash is often a file
 * that failed to load, so these pages must not need another one. Links are
 * plain <a>, which load the next page fresh.
 */

const primary =
  'inline-flex min-h-11 items-center rounded-pill bg-lime px-6 font-bold text-ink hover:brightness-105'
const secondary =
  'inline-flex min-h-11 items-center rounded-pill border-2 border-rule px-6 font-bold hover:border-paper'

/** A wrong address: the router and the server both show it, with a 404. */
export function NotFoundPage() {
  const { pathname } = useLocation()
  const copy = errorPages.notFound
  return (
    <DeadLine copy={copy} route="404">
      <p className="mt-5 inline-flex max-w-full flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl bg-panel px-4 py-3">
        <span className="label text-muted-dark">{copy.dialled}</span>
        <span className="min-w-0 font-mono text-sm break-all" translate="no">
          {pathname}
        </span>
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href="/" className={primary}>
          {errorPages.start}
        </a>
        <a href="/map" className={secondary}>
          {errorPages.map}
        </a>
      </div>
    </DeadLine>
  )
}

/**
 * A crash. Redial reloads the whole page rather than retrying in place: after
 * a new release, an open tab can ask for files that are gone, and only a
 * reload gets the new ones.
 */
export function DroppedPage({ error }: ErrorComponentProps) {
  const { pathname } = useLocation()
  const copy = errorPages.dropped
  const message = error instanceof Error ? error.message : String(error)
  const body = `${copy.body} ${site.url}${pathname}\n\n${message}`
  return (
    <DeadLine copy={copy} route={pathname}>
      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" onClick={() => window.location.reload()} className={primary}>
          {copy.redial}
        </button>
        <a href="/" className={secondary}>
          {errorPages.start}
        </a>
      </div>
      <a
        href={`mailto:${site.email}?subject=${encodeURIComponent(copy.subject)}&body=${encodeURIComponent(body)}`}
        className="mt-4 inline-block py-3 text-sm text-muted-dark underline hover:text-lime"
      >
        {copy.tell}
      </a>
      {import.meta.env.DEV && (
        <pre className="mt-4 overflow-auto rounded-2xl bg-panel p-4 text-xs text-alert">
          {error instanceof Error ? error.stack : message}
        </pre>
      )}
    </DeadLine>
  )
}

type DeadLineProps = {
  copy: { window: string; label: string; heading: string; text: string }
  route: string
  children: ReactNode
}

function DeadLine({ copy, route, children }: DeadLineProps) {
  useEffect(() => {
    const before = document.title
    document.title = `${copy.window} · ${site.shortName}`
    return () => {
      document.title = before
    }
  }, [copy.window])

  return (
    <main id="content" className="mx-auto max-w-5xl gutter py-12 md:py-20">
      <OsWindow title={copy.window} route={route}>
        <div className="grid items-center gap-8 p-6 md:grid-cols-[1fr_18rem] md:p-10">
          <div className="min-w-0">
            <p className="label text-lime">{copy.label}</p>
            <h1 className="mt-3 font-display text-h2">{copy.heading}</h1>
            <p className="mt-4 max-w-xl text-muted-dark">{copy.text}</p>
            {children}
          </div>
          <Unplugged />
        </div>
      </OsWindow>
    </main>
  )
}

/** A cable that has come out of its jack. Purely decorative. */
function Unplugged() {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      aria-hidden="true"
      className="order-first mx-auto w-40 md:order-none md:w-full"
    >
      <rect x="1.5" y="1.5" width="237" height="237" rx="28" fill="var(--panel)" />
      <rect x="1.5" y="1.5" width="237" height="237" rx="28" stroke="var(--rule)" strokeWidth="3" />
      {/* The empty jack, with its lamp blinking. */}
      <circle cx="176" cy="150" r="30" fill="#08100B" stroke="var(--rule)" strokeWidth="10" />
      <circle cx="176" cy="150" r="9" fill="var(--ink)" />
      <circle className="dead-lamp" cx="176" cy="98" r="7" fill="var(--alert)" />
      {/* The cable, hanging from its socket with the plug loose. */}
      <g className="dead-cable">
        <path
          d="M40 28 C40 96 108 84 100 132 C97 150 88 156 86 170"
          stroke="var(--lime)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <g transform="rotate(8 86 170)">
          <rect x="72" y="166" width="28" height="32" rx="7" fill="var(--lime)" />
          <rect x="77" y="198" width="5" height="16" rx="2" fill="var(--paper)" />
          <rect x="90" y="198" width="5" height="16" rx="2" fill="var(--paper)" />
        </g>
      </g>
      <circle cx="40" cy="28" r="12" fill="var(--lime)" stroke="var(--ink)" strokeWidth="4" />
    </svg>
  )
}
