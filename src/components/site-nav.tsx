import { useEffect, useRef, type PointerEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { site } from '@/content'
import { LONG_PRESS_MS, ringNow } from '@/lib/incoming-call'
import { motionAllowed } from '@/lib/motion-flag'

/**
 * Brand and secondary links. The call-status bar carries the map and CV.
 * Long-pressing the logo makes Kayode call (when motion is allowed); a
 * normal tap still goes home.
 */
export function SiteNav() {
  const timer = useRef<number | undefined>(undefined)
  const rang = useRef(false)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function press(e: PointerEvent) {
    if (!motionAllowed() || e.button !== 0) return
    rang.current = false
    timer.current = window.setTimeout(() => {
      rang.current = true
      ringNow()
    }, LONG_PRESS_MS)
  }

  function cancel() {
    window.clearTimeout(timer.current)
  }

  return (
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 gutter py-4">
      <Link
        to="/"
        className="font-display text-lg tracking-tight select-none [-webkit-touch-callout:none]"
        draggable={false}
        onPointerDown={press}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onContextMenu={(e) => {
          if (motionAllowed()) e.preventDefault() // no long-press menu on phones
        }}
        onClick={(e) => {
          // A long-press rang instead of going home.
          if (rang.current) {
            e.preventDefault()
            rang.current = false
          }
        }}
      >
        {site.shortName.toUpperCase()}
      </Link>
      <nav aria-label="Main" className="flex flex-wrap gap-x-5 gap-y-2 label">
        <Link to="/calendar" className="py-3 hover:text-lime">
          Calendar
        </Link>
        <Link to="/quick" className="py-3 hover:text-lime">
          60-second version
        </Link>
      </nav>
    </header>
  )
}
