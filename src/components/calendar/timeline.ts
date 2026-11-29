import { careerCalendar, type CallLogEntry } from '@/content'

export type CalendarId = CallLogEntry['calendar']

/** Calendar rows, top to bottom, with their colours from the design canvas. */
export const calendarRows: { id: CalendarId; color: string }[] = [
  { id: 'yalo', color: 'var(--signal)' },
  { id: 'penaid', color: 'var(--lime)' },
  { id: 'cousant', color: '#FFFFFF' },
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
  const end = entry.current ? Math.max(today, start + 0.25) : (entry.end ?? entry.year) + 1
  return { start, end }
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
