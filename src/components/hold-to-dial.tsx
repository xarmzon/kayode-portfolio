import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ring, site } from '@/content'
import { motionAllowed } from '@/lib/motion-flag'
import { cn } from '@/lib/utils'

/** How long to hold before the dial is full, in ms. */
export const HOLD_MS = 1200

type DialState = 'idle' | 'holding' | 'full' | 'ringing'

/**
 * Chapter 10: press and hold "Ring the line". A rotary dial turns and its
 * ring fills; at 100% phones buzz, and letting go opens email. Let go early
 * and the dial spins back. The fill and spin are CSS transitions on a
 * registered custom property (--dial-p); this only handles press and release.
 *
 * It is a real mailto link: Enter dials at once, and with reduced motion or
 * without JavaScript it is a plain link.
 */
export function HoldToDial() {
  const [state, setState] = useState<DialState>('idle')
  const timer = useRef<number | undefined>(undefined)
  const href = `mailto:${site.email}`

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function start(e: PointerEvent<HTMLAnchorElement>) {
    if (!motionAllowed() || e.button !== 0 || state === 'ringing') return
    e.currentTarget.setPointerCapture(e.pointerId)
    setState('holding')
    timer.current = window.setTimeout(() => {
      setState('full')
      navigator.vibrate?.(40)
    }, HOLD_MS)
  }

  function release() {
    window.clearTimeout(timer.current)
    if (state === 'full') {
      setState('ringing')
      window.location.href = href
      window.setTimeout(() => setState('idle'), 1500)
    } else if (state === 'holding') {
      setState('idle') // spins back
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      <a
        href={href}
        data-dial-state={state}
        className={cn(
          'hold-dial group relative flex size-32 shrink-0 touch-none items-center justify-center rounded-full select-none',
          '[-webkit-touch-callout:none]',
        )}
        onPointerDown={start}
        onPointerUp={release}
        onPointerCancel={() => {
          window.clearTimeout(timer.current)
          if (state !== 'ringing') setState('idle')
        }}
        onContextMenu={(e) => {
          if (motionAllowed()) e.preventDefault() // no long-press menu on phones
        }}
        onClick={(e) => {
          // Keyboard (detail 0), reduced motion and no-JS: a plain link.
          if (e.detail === 0 || !motionAllowed()) return
          e.preventDefault()
        }}
        aria-describedby="hold-to-dial-hint"
      >
        {/* The progress ring. */}
        <span aria-hidden="true" className="hold-dial-ring absolute inset-0 rounded-full" />
        {/* The rotary plate with its finger holes. */}
        <span aria-hidden="true" className="hold-dial-plate absolute inset-2.5 rounded-full bg-ink">
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="absolute top-1/2 left-1/2 size-3.5 rounded-full border-2 border-rule"
              style={{
                transform: `rotate(${i * 30 - 45}deg) translateY(-2.65rem) translate(-50%, -50%)`,
              }}
            />
          ))}
        </span>
        <span className="relative flex size-14 items-center justify-center rounded-full bg-signal text-ink shadow-window">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-6"
          >
            <path d="M6 3h3l2 5-2 1a11 11 0 0 0 6 6l1-2 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z" />
          </svg>
          <span className="sr-only">{ring.actions.ring}</span>
        </span>
      </a>
      <div>
        <p aria-live="polite" className="font-display text-2xl">
          {state === 'full' ? (
            ring.dial.release
          ) : state === 'ringing' ? (
            ring.dial.ringing
          ) : (
            <>
              {/* CSS picks one: hold when motion is allowed, a plain link otherwise. */}
              <span className="motion-only">{ring.dial.hold}</span>
              <span className="calm-only">{ring.actions.ring}</span>
            </>
          )}
        </p>
        <p id="hold-to-dial-hint" className="motion-only mt-1 label text-muted-dark">
          {ring.dial.hint}
        </p>
      </div>
    </div>
  )
}
