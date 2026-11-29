import { callLog, careerCalendar, type CallLogEntry } from '@/content'
import { EventButton } from './event-popover'
import {
  barSpan,
  calendarRows,
  fractionalYear,
  timelineYears,
  toPercent,
  type CalendarId,
} from './timeline'
import { useToday } from './use-today'

/**
 * Every role from 2017 to today as a bar on its calendar's row, with a red
 * line at today. Scrolls sideways inside its box on narrow screens.
 */
export function TimelineView({ visible }: { visible: ReadonlySet<CalendarId> }) {
  const todayDate = useToday()
  // Prerendered pages place current roles up to the end of the build year;
  // the browser moves them, and the "now" line, to today.
  const buildYear = Math.max(...callLog.map((e) => e.year))
  const today = todayDate ? fractionalYear(todayDate) : buildYear + 0.99
  const years = timelineYears(callLog, Math.floor(today))
  const rows = calendarRows.filter((r) => visible.has(r.id))

  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-2xl">
          {years[0]} – {years.at(-1)}
        </span>
        <span className="label text-muted-ink">{careerCalendar.heading}</span>
      </p>

      <div className="mt-4 overflow-x-auto pb-2">
        <div className="grid min-w-[44rem] grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3">
          <span />
          <ol className="relative flex border-b-[1.5px] border-[#D3DAC6]" aria-hidden="true">
            {years.map((y) => (
              <li key={y} className="flex-1 py-1.5 label text-muted-ink">
                {y}
              </li>
            ))}
          </ol>

          {rows.map((row) => (
            <TimelineRow
              key={row.id}
              id={row.id}
              color={row.color}
              entries={callLog.filter((e) => e.calendar === row.id)}
              years={years}
              today={today}
            />
          ))}

          <span />
          <div className="relative h-0">
            {todayDate && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 w-0.5 bg-alert"
                style={{
                  left: `${toPercent(today, years)}%`,
                  height: `calc(${rows.length} * 3.75rem + 2rem)`,
                }}
              >
                <span className="absolute -top-1.5 -left-[5px] size-3 rounded-full bg-alert" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function TimelineRow({
  id,
  color,
  entries,
  years,
  today,
}: {
  id: CalendarId
  color: string
  entries: CallLogEntry[]
  years: number[]
  today: number
}) {
  return (
    <>
      <p className="flex h-15 items-center gap-2 text-sm font-semibold">
        <span
          aria-hidden="true"
          className="size-3 shrink-0 rounded-[3px] border-[1.5px] border-ink"
          style={{ backgroundColor: color }}
        />
        {careerCalendar.calendars[id]}
      </p>
      <ul className="relative h-15" aria-label={careerCalendar.calendars[id]}>
        {/* Year gridlines. */}
        {years.slice(1).map((y) => (
          <li
            key={y}
            aria-hidden="true"
            className="absolute inset-y-0 w-px bg-[#E4EAD8]"
            style={{ left: `${toPercent(y, years)}%` }}
          />
        ))}
        {entries.map((entry) => {
          const span = barSpan(entry, today)
          const left = toPercent(span.start, years)
          const width = toPercent(span.end, years) - left
          return (
            <li
              key={`${entry.year}-${entry.role}`}
              className="@container absolute top-1.5"
              style={{ left: `${left}%`, width: `${width}%` }}
            >
              <EventButton entry={entry} className="h-12 w-full gap-1 px-1.5">
                <span className="line-clamp-2 text-[0.6875rem] leading-tight">
                  {entry.short ?? entry.role}
                </span>
                {entry.current && (
                  // Only where it fits; the bar touching the red line already says "now".
                  <span className="ml-auto hidden shrink-0 rounded-pill bg-ink px-1.5 py-0.5 label text-lime @[9rem]:inline">
                    {careerCalendar.now}
                  </span>
                )}
              </EventButton>
            </li>
          )
        })}
      </ul>
    </>
  )
}
