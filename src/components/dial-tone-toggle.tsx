import { useEffect, useState, useSyncExternalStore } from 'react'
import { boot } from '@/content'
import { Toggle } from '@/components/ui/toggle'
import { dialToneEnabled, playDialTone, setDialTone } from '@/lib/dial-tone'

const noSubscribe = () => () => {}

/**
 * Turns the dial-tone chirp on or off (off by default). Turning it on plays
 * the chirp straight away, during the tap, which browsers allow.
 */
export function DialToneToggle() {
  // The saved choice, read once the browser is available; off while prerendering.
  const saved = useSyncExternalStore(noSubscribe, dialToneEnabled, () => false)
  const [choice, setChoice] = useState<boolean | null>(null)
  const on = choice ?? saved

  // While the boot is still up, the tap or key that skips it plays the chirp.
  useEffect(() => {
    const root = document.documentElement
    if (!on || !root.classList.contains('boot')) return
    const chirp = () => playDialTone()
    window.addEventListener('pointerdown', chirp, { once: true, capture: true })
    window.addEventListener('keydown', chirp, { once: true, capture: true })
    return () => {
      window.removeEventListener('pointerdown', chirp, { capture: true })
      window.removeEventListener('keydown', chirp, { capture: true })
    }
  }, [on])

  return (
    <Toggle
      pressed={on}
      onPressedChange={(pressed) => {
        setChoice(pressed)
        setDialTone(pressed)
        if (pressed) playDialTone()
      }}
      className="min-h-11 gap-2 rounded-pill border-[1.5px] border-rule px-4 label text-muted-dark hover:bg-panel hover:text-paper aria-pressed:border-lime aria-pressed:bg-transparent aria-pressed:text-lime"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-4"
      >
        <path d="M4 9v6h4l5 4V5L8 9z" />
        {on ? (
          <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
        ) : (
          <path d="M17 9l5 6M22 9l-5 6" />
        )}
      </svg>
      {boot.dialTone}: {on ? boot.dialToneOn : boot.dialToneOff}
    </Toggle>
  )
}
