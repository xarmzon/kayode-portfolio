import { describe, expect, it } from 'vitest'
import { flipSteps } from './call-log-board'

describe('split-flap years', () => {
  it('always lands on the real year', () => {
    for (const flips of [3, 5, 10]) {
      const steps = flipSteps('2026', flips)
      expect(steps).toHaveLength(flips)
      expect(steps.at(-1)).toBe('2026')
    }
  })

  it('settles the first digits before the last ones', () => {
    // A "random" source that never matches the target digits.
    const steps = flipSteps('2017', 10, () => 0.95)
    const settled = steps.map((s) => [...s].map((d, i) => d === '2017'[i]))
    const firstSettle = (pos: number) => settled.findIndex((row) => row[pos])
    expect(firstSettle(0)).toBeLessThanOrEqual(firstSettle(3))
  })
})
