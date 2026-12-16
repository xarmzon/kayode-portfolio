import { Suspense, lazy, useEffect, useEffectEvent, useState } from 'react'
import {
  IDLE_MS,
  RANG_KEY,
  RING_EVENT,
  RING_WORD,
  pushKey,
  readShake,
  typingInField,
  type RingSource,
} from '@/lib/incoming-call'
import { motionAllowed } from '@/lib/motion-flag'

const IncomingCallCard = lazy(() =>
  import('./incoming-call-card').then((m) => ({ default: m.IncomingCallCard })),
)

/** True while the boot or the phone lock screen is covering the page. */
function introShowing() {
  const html = document.documentElement.classList
  return html.contains('boot') || html.contains('show-lock')
}

function rangThisVisit() {
  try {
    return window.sessionStorage.getItem(RANG_KEY) === '1'
  } catch {
    return false
  }
}

function markRang() {
  try {
    window.sessionStorage.setItem(RANG_KEY, '1')
  } catch {
    // No storage: the idle call may ring again on the next page.
  }
}

/**
 * "Kayode is calling…": listens for the visitor typing "ring", sitting idle,
 * long-pressing the logo (RING_EVENT) or shaking their phone, then slides in
 * an incoming-call card. Off entirely when motion is reduced. The card is
 * lazy-loaded, so it costs nothing until the phone rings.
 */
export function IncomingCall() {
  const [call, setCall] = useState<{ id: number; source: RingSource } | null>(null)

  const ring = useEffectEvent((source: RingSource) => {
    if (call || introShowing()) return
    setCall({ id: Date.now(), source })
    markRang()
  })

  useEffect(() => {
    if (!motionAllowed()) return

    let typed = ''
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typingInField(e.target)) return
      typed = pushKey(typed, e.key)
      if (typed === RING_WORD) {
        typed = ''
        ring('asked')
      }
    }

    let idle: number | undefined
    const resetIdle = () => {
      window.clearTimeout(idle)
      if (rangThisVisit()) return
      idle = window.setTimeout(() => {
        if (document.visibilityState === 'visible') ring('idle')
      }, IDLE_MS)
    }

    const onAsked = () => ring('asked')

    // Shake, only where the browser allows it without a permission prompt
    // (iPhones ask first, so there the logo long-press is the way in).
    let jolts: number[] = []
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.acceleration
      if (!a || a.x === null || a.y === null || a.z === null) return
      const shake = readShake(jolts, Math.hypot(a.x, a.y, a.z), e.timeStamp)
      jolts = shake.shaken ? [] : shake.jolts
      if (shake.shaken) ring('asked')
    }
    const canShake =
      typeof DeviceMotionEvent !== 'undefined' &&
      !('requestPermission' in DeviceMotionEvent) &&
      matchMedia('(pointer: coarse)').matches

    const activity = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'] as const
    window.addEventListener('keydown', onKey)
    window.addEventListener(RING_EVENT, onAsked)
    for (const type of activity) window.addEventListener(type, resetIdle, { passive: true })
    if (canShake) window.addEventListener('devicemotion', onMotion)
    resetIdle()

    return () => {
      window.clearTimeout(idle)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(RING_EVENT, onAsked)
      for (const type of activity) window.removeEventListener(type, resetIdle)
      window.removeEventListener('devicemotion', onMotion)
    }
  }, [])

  if (!call) return null
  return (
    <Suspense fallback={null}>
      <IncomingCallCard key={call.id} source={call.source} onEnd={() => setCall(null)} />
    </Suspense>
  )
}
