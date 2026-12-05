import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { callLog, callLogCopy } from '@/content'
import { NowBadge } from '@/components/now-badge'
import { promotionLabel } from '@/components/calendar/timeline'
import { playClack } from '@/lib/dial-tone'
import { motionAllowed } from '@/lib/motion-flag'

/** Time between flips of one digit, in ms. */
const FLIP_MS = 70

/**
 * Chapter 08: the call log as an airport board. As each role scrolls into
 * view its year flips through a few digits and lands, newest first, with a
 * soft clack when the dial tone is on. Phones flip fewer times. The real
 * year stays in the page underneath (selectable, read by screen readers);
 * the flaps are decoration. With reduced motion the years simply show.
 */
export function CallLogBoard() {
  return (
    <>
      <ol className="mt-8 space-y-5">
        {callLog.map((entry, i) => (
          <li
            key={`${entry.year}-${entry.where}-${entry.role}`}
            className="grid gap-1 sm:grid-cols-[5.5rem_1fr]"
          >
            <SplitFlapYear year={entry.year} order={i} />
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
        {callLogCopy.openCalendar}
      </Link>
    </>
  )
}

/** The digits a year shows while it flips towards `target`, one step at a time. */
export function flipSteps(target: string, flips: number, random = Math.random) {
  const steps: string[] = []
  for (let step = 1; step <= flips; step++) {
    steps.push(
      [...target]
        .map((digit, i) => {
          // Later digits keep flipping longer, like a real board settling.
          const settlesAt = flips - (target.length - 1 - i) * Math.ceil(flips / 6)
          return step >= settlesAt ? digit : String(Math.floor(random() * 10))
        })
        .join(''),
    )
  }
  steps[steps.length - 1] = target
  return steps
}

function SplitFlapYear({ year, order }: { year: number; order: number }) {
  const target = String(year)
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState<string | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !motionAllowed()) return
    const timers: number[] = []
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        const phone = window.matchMedia('(max-width: 47.99rem)').matches
        const steps = flipSteps(target, phone ? 5 : 10)
        const start = (order % 4) * 90
        steps.forEach((digits, i) => {
          timers.push(
            window.setTimeout(
              () => {
                setShown(digits)
                playClack()
              },
              start + i * FLIP_MS,
            ),
          )
        })
      },
      { threshold: 0.6 },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [target, order])

  const digits = shown ?? target
  return (
    <span ref={ref} className="relative inline-flex self-start font-mono text-lime">
      {/* The real year: selectable, and what screen readers read. */}
      <span className="split-flap-text">{target}</span>
      <span
        aria-hidden="true"
        className="split-flap absolute inset-x-0 top-0 flex items-start gap-0.5"
      >
        {[...digits].map((d, i) => (
          <span key={`${i}-${d}`} className="split-flap-digit">
            {d}
          </span>
        ))}
      </span>
    </span>
  )
}
