import { describe, expect, it } from 'vitest'
import { RING_WORD, SHAKE_FORCE, SHAKE_WINDOW_MS, pushKey, readShake } from './incoming-call'

describe('pushKey', () => {
  it('spots the ring word as it is typed', () => {
    let buffer = ''
    for (const key of 'xxRiNg') buffer = pushKey(buffer, key)
    expect(buffer).toBe(RING_WORD)
  })

  it('starts again on keys that are not letters', () => {
    expect(pushKey('rin', 'Shift')).toBe('')
    expect(pushKey('ri', 'Enter')).toBe('')
  })

  it('keeps only the last few letters', () => {
    expect(pushKey('ring', 's')).toBe('ings')
  })
})

describe('readShake', () => {
  it('needs three strong jolts close together', () => {
    const strong = SHAKE_FORCE + 5
    let state = readShake([], strong, 0)
    state = readShake(state.jolts, strong, 200)
    expect(state.shaken).toBe(false)
    state = readShake(state.jolts, strong, 400)
    expect(state.shaken).toBe(true)
  })

  it('ignores gentle movement', () => {
    let state = readShake([], 2, 0)
    state = readShake(state.jolts, 3, 100)
    state = readShake(state.jolts, 4, 200)
    expect(state.shaken).toBe(false)
  })

  it('forgets jolts that are too far apart', () => {
    const strong = SHAKE_FORCE + 5
    let state = readShake([], strong, 0)
    state = readShake(state.jolts, strong, SHAKE_WINDOW_MS + 100)
    state = readShake(state.jolts, strong, SHAKE_WINDOW_MS * 2 + 200)
    expect(state.shaken).toBe(false)
    expect(state.jolts).toHaveLength(1)
  })
})
