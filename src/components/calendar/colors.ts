import type { CallLogEntry } from '@/content'

/*
 * Calendar colours, on their own so that screens which only need a role's
 * colour (the phone lock and home screens) don't pull in the calendar.
 */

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

/** A role's colour, from the calendar it sits on. */
export function calendarColor(entry: CallLogEntry) {
  return calendarRows.find((r) => r.id === entry.calendar)?.color ?? 'var(--paper)'
}
