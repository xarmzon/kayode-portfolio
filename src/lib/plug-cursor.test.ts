import { describe, expect, it } from 'vitest'
import { MAX_LEAN, PULL, lean } from './plug-cursor'

describe('lean', () => {
  it('follows a fraction of the pointer offset', () => {
    expect(lean(10, -10)).toEqual({ x: 10 * PULL, y: -10 * PULL })
  })

  it('never leans further than the cap', () => {
    expect(lean(500, -500)).toEqual({ x: MAX_LEAN, y: -MAX_LEAN })
  })

  it('stays put with the pointer at the centre', () => {
    const { x, y } = lean(0, 0)
    expect(Math.abs(x)).toBe(0)
    expect(Math.abs(y)).toBe(0)
  })
})
