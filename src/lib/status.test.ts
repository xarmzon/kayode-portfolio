import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { formatDuration, MAX_CALL_MS, NEW_CALL_AFTER_MS, resolveStart } from './call-timer'

describe('formatDuration', () => {
  it.each([
    [0, '00:00'],
    [5.9, '00:05'],
    [134, '02:14'],
    [3725, '1:02:05'],
    [-3, '00:00'],
  ])('%s seconds → %s', (input, expected) => {
    expect(formatDuration(input)).toBe(expected)
  })
})

describe('visited chapters', () => {
  afterEach(() => {
    window.localStorage.clear()
    vi.resetModules()
    vi.restoreAllMocks()
  })

  it('records visits, keeps the latest last and persists them', async () => {
    const { markVisited, useVisited } = await import('./visited')
    const { result } = renderHook(() => useVisited())
    act(() => {
      markVisited('start')
      markVisited('yalo')
      markVisited('start')
    })
    expect(result.current).toEqual(['yalo', 'start'])
    expect(JSON.parse(window.localStorage.getItem('kayode:visited') ?? '[]')).toEqual([
      'yalo',
      'start',
    ])
  })

  it('ignores unknown slugs in storage', async () => {
    window.localStorage.setItem('kayode:visited', JSON.stringify(['penaid', 'nope', 3]))
    const { useVisited } = await import('./visited')
    const { result } = renderHook(() => useVisited())
    expect(result.current).toEqual(['penaid'])
  })

  it('keeps working when storage throws', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { markVisited, useVisited } = await import('./visited')
    const { result } = renderHook(() => useVisited())
    act(() => markVisited('river'))
    expect(result.current).toEqual(['river'])
  })
})

describe('call timer', () => {
  const now = 1_000_000_000_000

  it('continues a call the visitor is still on', () => {
    expect(resolveStart(now - 120_000, now - 5_000, now)).toBe(now - 120_000)
  })

  it('starts a new call after a long time away', () => {
    expect(resolveStart(now - 9 * 86_400_000, now - NEW_CALL_AFTER_MS - 1, now)).toBe(now)
  })

  it('starts a new call once a call has run its longest, even if the tab stayed active', () => {
    expect(resolveStart(now - 9 * 86_400_000, now - 5_000, now)).toBe(now)
    expect(resolveStart(now - MAX_CALL_MS - 1, now - 5_000, now)).toBe(now)
    expect(resolveStart(now - MAX_CALL_MS + 60_000, now - 5_000, now)).toBe(
      now - MAX_CALL_MS + 60_000,
    )
  })

  it('starts a new call when nothing usable is stored', () => {
    expect(resolveStart(0, 0, now)).toBe(now)
    expect(resolveStart(now + 60_000, now, now)).toBe(now)
  })
})
