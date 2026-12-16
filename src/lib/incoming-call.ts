/*
 * "Kayode is calling…": the incoming-call easter egg. This file holds the
 * small, testable rules; the listeners live in IncomingCall.
 */

/** Typing this word anywhere on the page (outside a text field) rings. */
export const RING_WORD = 'ring'

/** No pointer, key or scroll for this long and the phone rings, once per visit. */
export const IDLE_MS = 45_000

/** Hold the logo this long to ring. */
export const LONG_PRESS_MS = 600

/** An unanswered call hangs up after this long. */
export const RING_FOR_MS = 20_000

/** sessionStorage key set once the idle call has rung this visit. */
export const RANG_KEY = 'kayode:rang'

/** Window event that asks the phone to ring (the logo long-press sends it). */
export const RING_EVENT = 'kayode:ring'

/** How the call started: the visitor asked for it, or it came on its own. */
export type RingSource = 'asked' | 'idle'

/** Asks the phone to ring. */
export function ringNow() {
  window.dispatchEvent(new CustomEvent(RING_EVENT))
}

/** Adds a key press to the typed buffer, keeping only the last few letters. */
export function pushKey(buffer: string, key: string) {
  if (key.length !== 1) return '' // Shift, Enter, arrows… start again
  return (buffer + key.toLowerCase()).slice(-RING_WORD.length)
}

/** Movement (m/s², gravity removed) above this counts as one jolt of a shake. */
export const SHAKE_FORCE = 15
/** Jolts needed, all inside SHAKE_WINDOW_MS, to count as a shake. */
export const SHAKE_JOLTS = 3
export const SHAKE_WINDOW_MS = 800

/**
 * Records a motion reading and says whether the phone is being shaken.
 * Returns the jolt times still inside the window, to pass back next time.
 */
export function readShake(jolts: number[], force: number, now: number) {
  const recent = jolts.filter((t) => now - t <= SHAKE_WINDOW_MS)
  if (force > SHAKE_FORCE) recent.push(now)
  return { jolts: recent, shaken: recent.length >= SHAKE_JOLTS }
}

/** True when a key press is meant for a text field, not the page. */
export function typingInField(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
}
