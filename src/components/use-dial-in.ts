import { useEffect, useRef, useState } from 'react'
import { motionAllowed } from '@/lib/motion-flag'

/**
 * A line's connection state. `pending` is what the page is prerendered with:
 * CSS shows it as DIALING… when motion is allowed and as LIVE otherwise, so
 * nothing flashes and calm visitors (and no-JS) see the finished card.
 */
export type DialState = 'pending' | 'dialing' | 'ringing' | 'live'

/** When each step starts after the card comes into view, in ms. */
const RINGING_AT = 800
const LIVE_AT = 1700

/**
 * Rings a line in once, when 40% of it is on screen: DIALING… → RINGING →
 * LIVE. Does nothing when motion is not allowed.
 */
export function useDialIn<T extends Element>() {
  const ref = useRef<T>(null)
  const [state, setState] = useState<DialState>('pending')

  useEffect(() => {
    const el = ref.current
    if (!el || !motionAllowed()) return
    const timers: number[] = []
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        setState('dialing')
        timers.push(window.setTimeout(() => setState('ringing'), RINGING_AT))
        timers.push(window.setTimeout(() => setState('live'), LIVE_AT))
      },
      { threshold: 0.4 },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  return { ref, state }
}
