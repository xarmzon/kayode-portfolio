import { describe, expect, it } from 'vitest'
import { easeInOut, rideProgress, river, RIDE_MS } from './geometry'

describe('river geometry', () => {
  it('has four stops from users to business in both orientations', () => {
    for (const o of [river.across, river.down]) {
      expect(o.stops).toHaveLength(4)
      expect(o.stops[0]).toBe(0)
      expect(o.stops.at(-1)).toBe(1)
    }
  })

  it('eases from 0 to 1, symmetric about the middle', () => {
    expect(easeInOut(0)).toBe(0)
    expect(easeInOut(1)).toBe(1)
    expect(easeInOut(0.5)).toBeCloseTo(0.5)
    expect(easeInOut(0.25) + easeInOut(0.75)).toBeCloseTo(1)
  })

  it('lands a packet once its ride time has passed, and never goes past the bank', () => {
    expect(rideProgress(1000, 1000)).toBe(0)
    expect(rideProgress(1000, 1000 + RIDE_MS)).toBe(1)
    expect(rideProgress(1000, 1000 + RIDE_MS * 3)).toBe(1)
    expect(rideProgress(1000, 500)).toBe(0)
  })
})
