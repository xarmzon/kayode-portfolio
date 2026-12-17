import { useEffect } from 'react'
import { motionAllowed } from '@/lib/motion-flag'

/** A mouse or trackpad: a pointer that is precise and can hover. */
const DESKTOP_POINTER = '(hover: hover) and (pointer: fine)'

/**
 * Turns on the plug cursor on desktop with motion allowed. The code loads
 * only then, so touch devices and calm mode never download it. Renders
 * nothing.
 */
export function PlugCursor() {
  useEffect(() => {
    if (!motionAllowed() || !matchMedia(DESKTOP_POINTER).matches) return
    let stop: (() => void) | undefined
    let cancelled = false
    void import('@/lib/plug-cursor').then((m) => {
      if (!cancelled) stop = m.startPlugCursor()
    })
    return () => {
      cancelled = true
      stop?.()
    }
  }, [])
  return null
}
