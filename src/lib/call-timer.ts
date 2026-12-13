import { useEffect, useState } from 'react'

const START_KEY = 'kayode:call-started'
const SEEN_KEY = 'kayode:call-seen'

/** Away longer than this (tab hidden, browser closed) and the next visit is a new call. */
export const NEW_CALL_AFTER_MS = 30 * 60 * 1000
/** No call runs longer than this: a tab left open for days starts a new one. */
export const MAX_CALL_MS = 2 * 60 * 60 * 1000
/** How often an open page records that it is still on the line. */
const SEEN_EVERY_MS = 15_000

/**
 * When the current call started. A stored start is kept while the visitor
 * keeps coming back; after more than NEW_CALL_AFTER_MS away, or once the call
 * has run MAX_CALL_MS, a new call starts.
 */
export function resolveStart(stored: number, seen: number, now: number) {
  const valid = stored > 0 && stored <= now && now - stored <= MAX_CALL_MS
  const recent = seen > 0 && now - seen <= NEW_CALL_AFTER_MS
  return valid && recent ? stored : now
}

function read(key: string) {
  try {
    return Number(window.sessionStorage.getItem(key)) || 0
  } catch {
    return 0
  }
}

function write(key: string, value: number) {
  try {
    window.sessionStorage.setItem(key, String(value))
  } catch {
    // No storage: the timer simply runs from this page load.
  }
}

/** Starts or continues the call, and marks it as seen now. */
function startCall(now = Date.now()) {
  const start = resolveStart(read(START_KEY), read(SEEN_KEY), now)
  write(START_KEY, start)
  write(SEEN_KEY, now)
  return start
}

export function formatDuration(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

/**
 * Seconds on the line. Renders 0 on the server, then ticks once a second.
 * Coming back to the tab after a long time away starts a new call.
 */
export function useCallSeconds() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    let start = startCall()
    let lastSeen = Date.now()
    const tick = () => {
      const now = Date.now()
      if (now - start > MAX_CALL_MS) start = startCall(now) // a fresh call
      if (now - lastSeen >= SEEN_EVERY_MS) {
        lastSeen = now
        write(SEEN_KEY, now)
      }
      setSeconds((now - start) / 1000)
    }
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      start = startCall()
      lastSeen = Date.now()
      tick()
    }
    const onHidden = () => {
      if (document.visibilityState === 'hidden') write(SEEN_KEY, Date.now())
    }
    tick()
    const id = window.setInterval(tick, 1000)
    document.addEventListener('visibilitychange', onVisible)
    document.addEventListener('visibilitychange', onHidden)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
      document.removeEventListener('visibilitychange', onHidden)
    }
  }, [])
  return seconds
}
