import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { incomingCall, site } from '@/content'
import { RING_FOR_MS, type RingSource } from '@/lib/incoming-call'

type Props = { source: RingSource; onEnd: () => void }

const PHONE_ICON =
  'M6 3h3l2 5-2 1a11 11 0 0 0 6 6l1-2 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z'

/**
 * The incoming-call card. Accept opens email; Decline leaves a voicemail
 * with a Ring back link. Escape or Close hangs up, and an unanswered call
 * hangs up by itself. When the visitor asked for the call, Accept takes
 * focus (and focus goes back afterwards); an idle call never steals focus.
 */
export function IncomingCallCard({ source, onEnd }: Props) {
  const [stage, setStage] = useState<'ringing' | 'voicemail'>('ringing')
  const accept = useRef<HTMLAnchorElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const href = `mailto:${site.email}?subject=${encodeURIComponent(incomingCall.subject)}`

  const end = useEffectEvent(() => onEnd())

  useEffect(() => {
    if (source !== 'asked') return
    const before = document.activeElement
    accept.current?.focus()
    navigator.vibrate?.([200, 100, 200])
    return () => {
      if (before instanceof HTMLElement && before.isConnected) before.focus()
    }
  }, [source])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') end()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (stage !== 'ringing') return
    const id = window.setTimeout(() => end(), RING_FOR_MS)
    return () => window.clearTimeout(id)
  }, [stage])

  function decline() {
    setStage('voicemail')
    // Keep focus inside the card when Decline (now gone) had it.
    requestAnimationFrame(() => {
      if (source === 'asked') close.current?.focus()
    })
  }

  return (
    <section
      role="dialog"
      aria-labelledby="incoming-call-title"
      className="incoming-call fixed inset-x-3 top-3 z-50 rounded-3xl border-2 border-ink bg-ink p-5 text-paper shadow-window md:inset-x-auto md:top-auto md:right-6 md:bottom-6 md:w-88"
    >
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="incoming-call-icon flex size-12 shrink-0 items-center justify-center rounded-full bg-signal text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="size-5"
          >
            <path d={PHONE_ICON} strokeLinejoin="round" />
          </svg>
        </span>
        <div className="min-w-0">
          <p className="label text-lime">{incomingCall.label}</p>
          <h2 id="incoming-call-title" className="font-display text-2xl">
            {incomingCall.caller}
          </h2>
          <p className="text-sm text-muted-dark">{incomingCall.detail}</p>
        </div>
      </div>

      {stage === 'ringing' ? (
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={decline}
            className="min-h-11 rounded-pill bg-alert px-4 font-bold text-paper hover:brightness-110"
          >
            {incomingCall.decline}
          </button>
          <a
            ref={accept}
            href={href}
            onClick={() => window.setTimeout(onEnd, 300)}
            className="inline-flex min-h-11 items-center justify-center rounded-pill bg-lime px-4 font-bold text-ink hover:brightness-105"
          >
            {incomingCall.accept}
          </a>
        </div>
      ) : (
        <div className="mt-4" aria-live="polite">
          <p className="font-bold">{incomingCall.voicemail}</p>
          <p className="mt-2 rounded-2xl bg-panel p-3 text-sm">
            “{incomingCall.hello} {site.availability}. {incomingCall.bye}”
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={href}
              className="inline-flex min-h-11 items-center rounded-pill bg-lime px-4 font-bold text-ink hover:brightness-105"
            >
              {incomingCall.ringBack}
            </a>
            <button
              ref={close}
              type="button"
              onClick={onEnd}
              className="min-h-11 rounded-pill border-2 border-rule px-4 font-bold hover:border-paper"
            >
              {incomingCall.close}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
