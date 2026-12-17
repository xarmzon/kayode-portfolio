/*
 * The plug cursor, desktop only: over anything clickable the pointer becomes
 * a little plug (CSS, under html.plug), and pill buttons lean towards it.
 * Loaded on demand by PlugCursor, only with a fine pointer that can hover
 * and with motion allowed, so phones and calm mode never download it.
 */

/** What leans: the site's pill buttons and links, and anything marked data-magnetic. */
export const MAGNETIC = 'a.rounded-pill, button.rounded-pill, [data-magnetic]'

/** How far a button may lean, in px, and how much of the pointer's offset it follows. */
export const MAX_LEAN = 6
export const PULL = 0.2

/**
 * How far to move a button towards the pointer, given the pointer's offset
 * from the button's centre. Follows a fraction of the offset, capped.
 */
export function lean(dx: number, dy: number) {
  const clamp = (v: number) => Math.max(-MAX_LEAN, Math.min(MAX_LEAN, v * PULL))
  return { x: Math.round(clamp(dx) * 10) / 10, y: Math.round(clamp(dy) * 10) / 10 }
}

/** Starts the plug cursor. Returns a function that stops it. */
export function startPlugCursor() {
  const root = document.documentElement
  root.classList.add('plug')
  let current: HTMLElement | null = null
  let frame = 0
  let last: PointerEvent | null = null

  const release = () => {
    if (current) current.style.translate = ''
    current = null
  }

  const update = () => {
    frame = 0
    const e = last
    if (!e || e.pointerType !== 'mouse') return release()
    const target = e.target instanceof Element ? e.target.closest<HTMLElement>(MAGNETIC) : null
    if (target !== current) release()
    if (!target) return
    current = target
    const box = target.getBoundingClientRect()
    const { x, y } = lean(
      e.clientX - (box.left + box.width / 2),
      e.clientY - (box.top + box.height / 2),
    )
    target.style.translate = `${x}px ${y}px`
  }

  const onMove = (e: PointerEvent) => {
    last = e
    frame ||= requestAnimationFrame(update)
  }
  const onLeave = () => {
    last = null
    release()
  }

  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', onLeave)
  window.addEventListener('blur', onLeave)
  return () => {
    cancelAnimationFrame(frame)
    release()
    root.classList.remove('plug')
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('blur', onLeave)
  }
}
