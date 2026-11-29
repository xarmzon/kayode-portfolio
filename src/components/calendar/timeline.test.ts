import { describe, expect, it } from 'vitest'
import { callLog } from '@/content'
import {
  barLabel,
  barSpan,
  fractionalYear,
  laneBars,
  promotionLabel,
  timelineYears,
  toPercent,
  yearsLabel,
} from './timeline'

const entry = (where: string, year: number) => {
  const e = callLog.find((c) => c.where === where && c.year === year)
  if (!e) throw new Error(`No call log entry for ${where} ${year}`)
  return e
}

describe('Career Calendar timeline', () => {
  it('runs from 2017 to this year', () => {
    const years = timelineYears(callLog, 2026)
    expect(years[0]).toBe(2017)
    expect(years.at(-1)).toBe(2026)
    expect(years).toHaveLength(10)
  })

  it('keeps growing as the years pass', () => {
    expect(timelineYears(callLog, 2028).at(-1)).toBe(2028)
  })

  it('places a date as a share of the width', () => {
    const years = timelineYears(callLog, 2026)
    expect(toPercent(2017, years)).toBe(0)
    expect(toPercent(2027, years)).toBe(100)
    expect(toPercent(2022, years)).toBe(50)
  })

  it('runs current roles to today and past roles through their last year', () => {
    const today = fractionalYear(new Date(Date.UTC(2026, 10, 29)))
    expect(today).toBeGreaterThan(2026.9)
    expect(barSpan(entry('YALO', 2025), today)).toEqual({ start: 2025, end: today })
    expect(barSpan(entry('University of Ilorin', 2017), today)).toEqual({ start: 2017, end: 2022 })
    expect(barSpan(entry('Naurix Limited', 2021), today)).toEqual({ start: 2021, end: 2022 })
  })

  it('uses the full role on long bars and the short label only on short ones', () => {
    const today = fractionalYear(new Date(Date.UTC(2026, 10, 29)))
    const website = callLog.find((e) => e.role === 'Website Developer')
    if (!website) throw new Error('No Mayovest website role')
    expect(barLabel(website, barSpan(website, today))).toBe('Website Developer')
    const consultant = entry('Cousant Limited', 2023)
    expect(barLabel(consultant, barSpan(consultant, today))).toBe('Consultant')
  })

  it('puts both Mayovest roles on the Mayovest row, one lane each', () => {
    const today = fractionalYear(new Date(Date.UTC(2026, 10, 29)))
    const mayovest = callLog.filter((e) => e.calendar === 'mayovest')
    expect(mayovest.map((e) => e.role).sort()).toEqual([
      'Web Development Trainer',
      'Website Developer',
    ])
    const { bars, lanes } = laneBars(mayovest, today)
    expect(lanes).toBe(2)
    expect(new Set(bars.map((b) => b.lane)).size).toBe(2)
  })

  it('keeps roles that follow each other on one lane', () => {
    const today = fractionalYear(new Date(Date.UTC(2026, 10, 29)))
    expect(
      laneBars(
        callLog.filter((e) => e.calendar === 'cousant'),
        today,
      ).lanes,
    ).toBe(1)
  })

  it('stops a role paused this year at today, not at the end of the year', () => {
    const today = fractionalYear(new Date(Date.UTC(2026, 10, 29)))
    const trainer = callLog.find((e) => e.role === 'Web Development Trainer')
    if (!trainer) throw new Error('No Mayovest trainer role')
    expect(barSpan(trainer, today)).toEqual({ start: 2022, end: today })
    expect(yearsLabel(trainer)).toBe('2022–2026')
  })

  it('notes the 2026 promotions at Penaid and YALO', () => {
    expect(promotionLabel(entry('Penaid', 2023))).toBe('Promoted 2026 · from Software Developer')
    expect(promotionLabel(entry('YALO', 2025))).toBe('Promoted 2026 · from Frontend Developer')
    expect(promotionLabel(entry('Naurix Limited', 2021))).toBeNull()
  })

  it('labels dates with start years only, except a given end year', () => {
    expect(yearsLabel(entry('YALO', 2025))).toBe('Since 2025 · Now')
    expect(yearsLabel(entry('University of Ilorin', 2017))).toBe('2017–2021')
    expect(yearsLabel(entry('Naurix Limited', 2021))).toBe('2021')
  })
})
