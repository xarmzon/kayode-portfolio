import { careerCalendar, type CallLogEntry } from '@/content'

export type CalendarId = CallLogEntry['calendar']

/** Calendar rows, top to bottom, with their colours from the design canvas. */
export const calendarRows: { id: CalendarId; color: string }[] = [
  { id: 'yalo', color: 'var(--signal)' },
  { id: 'penaid', color: 'var(--lime)' },
  { id: 'cousant', color: '#FFFFFF' },
  { id: 'mayovest', color: '#9FD8B6' },
  { id: 'teaching', color: '#B9D7A0' },
  { id: 'builds', color: '#E4EAD8' },
]

/** Today as a fractional year, e.g. 2026.91 for late November 2026. */
export function fractionalYear(date: Date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1)
  const next = Date.UTC(date.getUTCFullYear() + 1, 0, 1)
  return date.getUTCFullYear() + (date.getTime() - start) / (next - start)
}

/** The years the timeline shows: from the first role to this year. */
export function timelineYears(entries: CallLogEntry[], thisYear: number) {
  const first = Math.min(...entries.map((e) => e.year))
  const last = Math.max(thisYear, ...entries.map((e) => e.year))
  return Array.from({ length: last - first + 1 }, (_, i) => first + i)
}

/**
 * Where a role's bar sits, as fractional years. Current roles run to today;
 * past roles fill their last year (or their start year when no end is given).
 */
export function barSpan(entry: CallLogEntry, today: number) {
  const start = entry.year
  // A past role fills its last year, but never runs past today (a role paused this year).
  const end = entry.current
    ? Math.max(today, start + 0.25)
    : Math.min((entry.end ?? entry.year) + 1, Math.max(today, start + 0.25))
  return { start, end }
}

/**
 * Stacks a row's bars into lanes so overlapping roles at the same company
 * (Mayovest's two 2022 roles) sit one above the other, not on top of each other.
 */
export function laneBars(entries: CallLogEntry[], today: number) {
  const laneEnds: number[] = []
  const bars = [...entries]
    .map((entry) => ({ entry, span: barSpan(entry, today) }))
    .sort((a, b) => a.span.start - b.span.start || b.span.end - a.span.end)
    .map((bar) => {
      let lane = laneEnds.findIndex((end) => end <= bar.span.start)
      if (lane === -1) lane = laneEnds.length
      laneEnds[lane] = bar.span.end
      return { ...bar, lane }
    })
  return { bars, lanes: Math.max(1, laneEnds.length) }
}

/** "Promoted 2026 · from Software Developer", for roles with a promotion inside them. */
export function promotionLabel(entry: CallLogEntry) {
  const p = entry.promotedFrom
  return p
    ? careerCalendar.promoted.replace('{year}', String(p.year)).replace('{role}', p.role)
    : null
}

/** Bars shorter than this use the role's short label, if it has one. */
export const SHORT_LABEL_YEARS = 1.5

/** The text on a bar: the full role wherever it fits, the short label on short bars. */
export function barLabel(entry: CallLogEntry, span: { start: number; end: number }) {
  return span.end - span.start < SHORT_LABEL_YEARS ? (entry.short ?? entry.role) : entry.role
}

/** A position on the timeline as a percentage of its width. */
export function toPercent(value: number, years: number[]) {
  const first = years[0] ?? 0
  const span = years.length
  return ((value - first) / span) * 100
}

/**
 * The dates a popover shows. Start year only, per the copy rules, except
 * where an end year is given; current roles say so.
 */
export function yearsLabel(entry: CallLogEntry) {
  if (entry.end) return `${entry.year}–${entry.end}`
  if (entry.current) return `${careerCalendar.since} ${entry.year} · ${careerCalendar.now}`
  return String(entry.year)
}
