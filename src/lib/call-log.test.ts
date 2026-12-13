import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'

describe('call log', () => {
  afterEach(() => {
    window.sessionStorage.clear()
    vi.resetModules()
    vi.restoreAllMocks()
  })

  it('counts packets and each language once, and clears for Replay', async () => {
    const { clearCallLog, logLanguage, logPackets, useCallLog } = await import('./call-log')
    const { result } = renderHook(() => useCallLog())
    act(() => {
      logPackets(1)
      logPackets(2)
      logLanguage('Go')
      logLanguage('Go')
      logLanguage('C#')
    })
    expect(result.current).toEqual({ packets: 3, languages: ['Go', 'C#'] })
    act(() => clearCallLog())
    expect(result.current).toEqual({ packets: 0, languages: [] })
  })

  it('keeps working when storage throws', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { logPackets, useCallLog } = await import('./call-log')
    const { result } = renderHook(() => useCallLog())
    act(() => logPackets(1))
    expect(result.current?.packets).toBe(1)
  })
})
