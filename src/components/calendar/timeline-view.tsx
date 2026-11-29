import { callLog, careerCalendar } from '@/content'
import { EventButton } from './event-popover'
import {
  barLabel,
  laneBars,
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
  const rows = calendarRows
    .filter((r) => visible.has(r.id))
    .map((r) => ({
      ...r,
      ...laneBars(
        callLog.filter((e) => e.calendar === r.id),
        today,
      ),
    }))
  const totalLanes = rows.reduce((sum, r) => sum + r.lanes, 0)

  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-2xl">
          {years[0]} – {years.at(-1)}
        </span>
        <span className="label text-muted-ink">{careerCalendar.heading}</span>
      </p>

      <div className="mt-4 overflow-x-auto pb-2">
        <div className="grid min-w-[44rem] grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3">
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
              bars={row.bars}
              lanes={row.lanes}
              years={years}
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
                  height: `calc(${totalLanes} * ${LANE_REM}rem + 2rem)`,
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

/** Height of one lane of bars, in rem. */
const LANE_REM = 3.75

function TimelineRow({
  id,
  color,
  bars,
  lanes,
  years,
}: {
  id: CalendarId
  color: string
  bars: ReturnType<typeof laneBars>['bars']
  lanes: number
  years: number[]
}) {
  const height = { height: `${lanes * LANE_REM}rem` }
  return (
    <>
      <p className="flex items-start gap-2 pt-4.5 text-sm font-semibold" style={height}>
        <span
          aria-hidden="true"
          className="mt-1 size-3 shrink-0 rounded-full border-[1.5px] border-ink"
          style={{ backgroundColor: color }}
        />
        {careerCalendar.calendars[id]}
      </p>
      <ul className="relative" style={height} aria-label={careerCalendar.calendars[id]}>
        {/* Year gridlines. */}
        {years.slice(1).map((y) => (
          <li
            key={y}
            aria-hidden="true"
            className="absolute inset-y-0 w-px bg-[#E4EAD8]"
            style={{ left: `${toPercent(y, years)}%` }}
          />
        ))}
        {bars.map(({ entry, span, lane }) => {
          const left = toPercent(span.start, years)
          const width = toPercent(span.end, years) - left
          return (
            <li
              key={`${entry.year}-${entry.role}`}
              className="absolute"
              style={{
                left: `${left}%`,
                width: `${width}%`,
                top: `calc(${lane * LANE_REM}rem + 0.375rem)`,
              }}
            >
              <EventButton entry={entry} className="h-12 w-full px-1.5">
                <span className="line-clamp-2 text-[0.6875rem] leading-tight">
                  {barLabel(entry, span)}
                </span>
              </EventButton>
              {entry.current && (
                // A tag on the bar's corner, so it never takes room from the label.
                <span className="pointer-events-none absolute -top-2 right-1.5 rounded-pill bg-ink px-1.5 py-px label text-[0.5625rem] text-lime">
                  {careerCalendar.now}
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
