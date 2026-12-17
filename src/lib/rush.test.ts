import { describe, expect, it } from 'vitest'
import { chipRows, toolJobs } from '@/content'
import {
  FIRST_CALL_MS,
  GAME_MS,
  LAST_CALL_MS,
  callWindowMs,
  currentCall,
  patchPoints,
  rushDeck,
  rushReady,
  rushReducer,
  shuffle,
  type RushCall,
} from './rush'

const zoho = chipRows.find((r) => r.label === 'Zoho')?.chips ?? []

describe('rushDeck', () => {
  const deck = rushDeck(toolJobs, zoho)

  it('only has tools used at one or two of the three lines', () => {
    expect(deck.length).toBeGreaterThan(10)
    for (const call of deck) {
      expect(call.lines.length).toBeGreaterThan(0)
      expect(call.lines.length).toBeLessThan(3)
    }
    const tools = deck.map((c) => c.tool)
    expect(tools).not.toContain('Vite') // all three lines
    expect(tools).not.toContain('WordPress · PHP') // Mayovest only
    expect(tools).not.toContain('TanStack Start') // this portfolio
  })

  it('names Zoho apps in full', () => {
    expect(deck.find((c) => c.tool === 'Desk')?.label).toBe('Zoho Desk')
    expect(deck.find((c) => c.tool === 'Go')?.label).toBe('Go')
  })

  it('never puts React on the YALO line', () => {
    expect(deck.find((c) => c.tool === 'React')?.lines).toEqual(['Penaid', 'Cousant'])
  })
})

describe('rules', () => {
  it('shuffles without losing calls', () => {
    const items = [1, 2, 3, 4, 5]
    expect([...shuffle(items, () => 0.3)].sort()).toEqual(items)
  })

  it('gives less time per call as the game goes on', () => {
    expect(callWindowMs(0)).toBe(FIRST_CALL_MS)
    expect(callWindowMs(GAME_MS)).toBe(LAST_CALL_MS)
    expect(callWindowMs(GAME_MS / 2)).toBeLessThan(FIRST_CALL_MS)
  })

  it('pays more for speed and streaks', () => {
    expect(patchPoints(1, 0)).toBe(100)
    expect(patchPoints(1, 1)).toBe(150)
    expect(patchPoints(3, 0)).toBe(300)
    expect(patchPoints(20, 0)).toBe(500) // capped at x5
  })
})

describe('rushReducer', () => {
  const deck: RushCall[] = [
    { tool: 'Go', label: 'Go', lines: ['Penaid'] },
    { tool: 'Books', label: 'Zoho Books', lines: ['YALO'] },
    { tool: 'Zod', label: 'Zod', lines: ['Cousant'] },
  ]
  const started = rushReducer(rushReady, { type: 'start', now: 0, deck })

  it('scores a right patch and builds a streak', () => {
    let s = rushReducer(started, { type: 'patch', now: 0, line: 'Penaid' })
    expect(s.score).toBe(150)
    s = rushReducer(s, { type: 'patch', now: s.callStart, line: 'YALO' })
    expect(s.streak).toBe(2)
    expect(s.score).toBe(150 + 300)
    expect(currentCall(s)?.tool).toBe('Zod')
  })

  it('breaks the streak on a wrong line', () => {
    let s = rushReducer(started, { type: 'patch', now: 0, line: 'Penaid' })
    s = rushReducer(s, { type: 'patch', now: 0, line: 'Cousant' })
    expect(s.streak).toBe(0)
    expect(s.missed).toBe(1)
    expect(s.last).toEqual({ kind: 'wrong', line: 'Cousant' })
  })

  it('drops a call left ringing too long', () => {
    const s = rushReducer(started, { type: 'tick', now: FIRST_CALL_MS })
    expect(s.missed).toBe(1)
    expect(s.last?.kind).toBe('drop')
    expect(s.index).toBe(1)
  })

  it('ends after thirty seconds and ignores later patches', () => {
    const over = rushReducer(started, { type: 'tick', now: GAME_MS })
    expect(over.phase).toBe('over')
    expect(rushReducer(over, { type: 'patch', now: GAME_MS, line: 'Penaid' })).toBe(over)
  })
})
