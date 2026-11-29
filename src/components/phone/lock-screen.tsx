import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type RefObject,
} from 'react'
import { callLog, chapters, phone, site } from '@/content'
import { calendarColor } from '@/components/calendar/event-popover'
import { WorldScene } from '@/components/world/world-backdrop'
import { formatDuration, useCallSeconds } from '@/lib/call-timer'
import { useVisited } from '@/lib/visited'
import { cn } from '@/lib/utils'
import { CvIcon, RingIcon } from './app-icons'
import '@/lib/boot'

/** sessionStorage key set once the visitor has unlocked. */
export const UNLOCKED_KEY = 'kayode:unlocked'

/**
 * Runs in <head> before the first paint: shows the lock screen on phones on
 * the first visit to / in a session. Without JavaScript it never runs, so
 * the page is simply readable.
 */
export const LOCK_SCREEN_SCRIPT = `(function(){try{if(location.pathname==='/'&&matchMedia('(max-width: 47.99rem)').matches&&!sessionStorage.getItem('${UNLOCKED_KEY}'))document.documentElement.classList.add('show-lock')}catch(e){}})()`

const SWIPE_TO_UNLOCK = 80
const noSubscribe = () => () => {}

function useClock() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = window.setInterval(tick, 15_000)
    return () => window.clearInterval(id)
  }, [])
  return now
}

/**
 * KayodeOS lock screen (iOS-style): the call already "on the line" in the
 * Dynamic Island, a big clock, widgets and one notification per current
 * role. Swipe up, tap "Place your call" or press Escape to enter chapter 00.
 */
export function LockScreen() {
  // Whether the head script asked for the lock screen; false while prerendering.
  const requested = useSyncExternalStore(
    noSubscribe,
    () => document.documentElement.classList.contains('show-lock'),
    () => false,
  )
  const [unlocked, setUnlocked] = useState(false)
  const open = requested && !unlocked
  const [drag, setDrag] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [dragging, setDragging] = useState(false)
  const start = useRef(0)
  const unlockButton = useRef<HTMLButtonElement>(null)

  const onEscape = useEffectEvent(() => unlock())
  useEffect(() => {
    if (!open) return
    unlockButton.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEscape()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function unlock() {
    try {
      window.sessionStorage.setItem(UNLOCKED_KEY, '1')
    } catch {
      // No storage: it shows again next visit, which is fine.
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finish = () => {
      document.documentElement.classList.remove('show-lock')
      setUnlocked(true)
      // The operator boot was waiting for the lock screen; play it now.
      window.kayodeBoot?.()
      setLeaving(false)
      setDrag(0)
      // Hand focus to the chapter the visitor just unlocked.
      const content = document.getElementById('content')
      content?.setAttribute('tabindex', '-1')
      content?.focus({ preventScroll: true })
    }
    if (reduce) return finish()
    setLeaving(true)
    window.setTimeout(finish, 320)
  }

  const onPointerDown = (e: PointerEvent) => {
    start.current = e.clientY
    setDragging(true)
  }
  const onPointerMove = (e: PointerEvent) => {
    if (dragging) setDrag(Math.min(0, e.clientY - start.current))
  }
  const onPointerUp = () => {
    if (!dragging) return
    setDragging(false)
    if (drag < -SWIPE_TO_UNLOCK) unlock()
    else setDrag(0)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={phone.lock.label}
      className={cn(
        'lock-screen fixed inset-0 z-50 touch-none flex-col overflow-hidden bg-ink text-paper select-none md:hidden',
        !open && 'pointer-events-none',
        !dragging && 'transition-transform duration-300 ease-out',
      )}
      style={{ transform: leaving ? 'translateY(-100%)' : `translateY(${drag}px)` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <WorldScene slug="start" className="absolute inset-0" />
      <LockContent unlockButton={unlockButton} onUnlock={unlock} />
    </div>
  )
}

function LockContent({
  unlockButton,
  onUnlock,
}: {
  unlockButton: RefObject<HTMLButtonElement | null>
  onUnlock: () => void
}) {
  const now = useClock()
  const seconds = useCallSeconds()
  const visited = useVisited().length
  const current = callLog.filter((e) => e.current)
  const share = Math.round((visited / chapters.length) * 100)

  return (
    <div className="relative flex h-full flex-col px-4 pt-3 pb-6">
      {/* Dynamic Island: the call is already live. */}
      <p className="mx-auto flex h-9 w-52 items-center justify-between rounded-pill bg-black px-3.5 font-mono text-[0.625rem]">
        <span className="inline-flex items-center gap-1.5 text-lime uppercase">
          <span aria-hidden="true" className="size-1.75 rounded-full bg-signal" />
          On the line
        </span>
        <span className="tabular-nums">{formatDuration(seconds)}</span>
      </p>

      <div className="mt-6 text-center" aria-live="off">
        <p className="min-h-6 text-[1.0625rem] font-semibold">
          {now?.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <p className="min-h-24 font-display text-8xl leading-none tracking-[-0.02em] text-lime">
          {now?.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2.5">
        <div className="rounded-[1.25rem] bg-ink/80 p-3 ring-1 ring-rule">
          <p className="font-mono text-[0.625rem] text-lime uppercase">{phone.lock.calendarNow}</p>
          <ul className="mt-1 text-[0.8125rem] leading-snug font-semibold">
            {current.map((e) => (
              <li key={`${e.where}-${e.role}`}>{e.where.replace(' Limited', '')}</li>
            ))}
          </ul>
        </div>
        <div className="flex items-center gap-2.5 rounded-[1.25rem] bg-ink/80 p-3 ring-1 ring-rule">
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-full"
            style={{
              background: `conic-gradient(var(--signal) 0 ${share}%, var(--rule) ${share}% 100%)`,
            }}
          >
            <span className="size-8 rounded-full bg-ink" />
          </span>
          <p className="text-[0.8125rem] font-semibold">
            {phone.lock.trail}
            <span className="block font-mono text-[0.625rem] text-lime uppercase">
              {visited} / {chapters.length} {phone.lock.stops}
            </span>
          </p>
        </div>
      </div>

      {/* One notification per current role, stacked like a phone. */}
      <ul className="mt-auto flex flex-col">
        {current.map((e, i) => (
          <li
            key={`${e.where}-${e.role}`}
            className={cn(
              'flex gap-3 rounded-[1.375rem] bg-paper/90 px-3.5 py-3 text-ink',
              i > 0 && '-mt-2 origin-top scale-[0.96] opacity-90',
              i > 1 && 'scale-[0.92] opacity-80',
            )}
            style={{ zIndex: current.length - i }}
          >
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-[24%] border-2 border-ink"
              style={{ backgroundColor: calendarColor(e) }}
            >
              <RingIcon className="size-4.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex justify-between gap-2 font-mono text-[0.625rem] font-semibold tracking-[0.06em] uppercase">
                <span className="truncate">
                  {e.where.replace(' Limited', '')} · {e.role}
                </span>
                <span className="font-sans tracking-normal text-muted-ink normal-case">
                  {phone.lock.now}
                </span>
              </p>
              <p className={cn('mt-0.5 text-[0.8125rem] leading-snug', i > 0 && 'line-clamp-1')}>
                {e.line}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex items-center justify-between gap-3">
        <a
          href={site.cvPath}
          aria-label="Download CV"
          className="flex size-13 items-center justify-center rounded-full bg-[rgba(8,16,11,0.6)]"
        >
          <CvIcon className="size-6" />
        </a>
        <button
          ref={unlockButton}
          type="button"
          onClick={onUnlock}
          className="flex min-h-11 flex-col items-center gap-1 rounded-pill px-2 font-mono text-[0.6875rem] font-semibold tracking-[0.08em] uppercase"
        >
          <span aria-hidden="true" className="text-lime">
            ↑
          </span>
          {phone.lock.swipe}
          <span className="sr-only">: {phone.lock.placeCall}</span>
        </button>
        <a
          href={`mailto:${site.email}`}
          aria-label="Ring the line"
          className="flex size-13 items-center justify-center rounded-full bg-signal text-ink"
        >
          <RingIcon className="size-6" />
        </a>
      </div>
      <span aria-hidden="true" className="mx-auto mt-3 h-1.25 w-34 rounded-full bg-paper" />
    </div>
  )
}
