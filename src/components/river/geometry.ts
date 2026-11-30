/*
 * The data river, drawn two ways: across on wide screens, down on phones (a
 * vertical pipeline). Each has its path and the four stops along it, as a
 * fraction of the path's length: users, two hops, business.
 */

export type Orientation = 'across' | 'down'

export const river: Record<
  Orientation,
  { viewBox: string; path: string; stops: readonly number[] }
> = {
  across: {
    viewBox: '0 0 1000 200',
    path: 'M60 110 C 200 40, 300 170, 420 100 S 640 40, 760 110 S 900 160, 940 100',
    stops: [0, 0.33, 0.66, 1],
  },
  down: {
    viewBox: '0 0 330 640',
    path: 'M100 50 C 40 150, 160 220, 100 320 S 40 480, 100 590',
    stops: [0, 0.33, 0.66, 1],
  },
}

/** How long a packet takes to ride from users to business, in ms. */
export const RIDE_MS = 2200

/** Ease in and out, so a packet sets off gently and settles on the bank. */
export function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
}

/** Progress (0–1) of a packet launched at `startedAt`, at time `now`. */
export function rideProgress(startedAt: number, now: number, rideMs = RIDE_MS) {
  return easeInOut(Math.min(1, Math.max(0, (now - startedAt) / rideMs)))
}
