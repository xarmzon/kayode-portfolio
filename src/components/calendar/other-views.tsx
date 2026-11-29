import { callLog, careerCalendar, type CallLogEntry } from '@/content'
import { cn } from '@/lib/utils'
import { EventButton, calendarColor } from './event-popover'
import { timelineYears, type CalendarId } from './timeline'
import { useToday } from './use-today'

/*
 * Day, Week, Month and Year views. Loaded only when one of their tabs is
 * opened, so they cost nothing on first load.
 */

type ViewProps = { visible: ReadonlySet<CalendarId> }

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function currentRoles(visible: ReadonlySet<CalendarId>) {
  return callLog.filter((e) => e.current && visible.has(e.calendar))
}

function RoleChip({ entry, compact = false }: { entry: CallLogEntry; compact?: boolean }) {
  return (
    <EventButton
      entry={entry}
      className={cn('w-full', compact && 'min-h-8 px-1.5 text-[0.6875rem]')}
    >
      <span className="truncate">
        {compact ? entry.where.replace(' Limited', '') : `${entry.role} · ${entry.where}`}
      </span>
    </EventButton>
  )
}

/** Monday of the week that holds `date`. */
function startOfWeek(date: Date) {
  const d = new Date(date)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}

function sameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString()
}

export function DayView({ visible }: ViewProps) {
  const today = useToday()
  if (!today) return null
  const roles = currentRoles(visible)
  return (
    <div>
      <p className="font-display text-2xl">
        {today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
      </p>
      <p className="mt-4 label text-muted-ink">{careerCalendar.onTheLineToday}</p>
      <ul className="mt-2 space-y-2">
        {roles.map((e) => (
          <li key={`${e.year}-${e.role}`}>
            <RoleChip entry={e} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export function WeekView({ visible }: ViewProps) {
  const today = useToday()
  if (!today) return null
  const monday = startOfWeek(today)
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
  const roles = currentRoles(visible)
  return (
    <div className="overflow-x-auto pb-2">
      <ol className="grid min-w-[40rem] grid-cols-7 gap-1.5">
        {days.map((d, i) => (
          <li
            key={d.toISOString()}
            className={cn(
              'flex min-h-48 flex-col gap-1.5 rounded-lg border-[1.5px] p-1.5',
              sameDay(d, today) ? 'border-ink bg-[#F4F6EE]' : 'border-[#E4EAD8]',
            )}
          >
            <p className="label text-muted-ink">
              {weekdays[i]} <span className="text-ink">{d.getDate()}</span>
            </p>
            {roles.map((e) => (
              <RoleChip key={`${e.year}-${e.role}`} entry={e} compact />
            ))}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function MonthView({ visible }: ViewProps) {
  const today = useToday()
  if (!today) return null
  const roles = currentRoles(visible)
  const first = new Date(today.getFullYear(), today.getMonth(), 1)
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const lead = (first.getDay() + 6) % 7
  return (
    <div>
      <p className="font-display text-2xl">
        {today.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
      </p>
      <ol className="mt-3 grid grid-cols-7 gap-1">
        {weekdays.map((w) => (
          <li key={w} aria-hidden="true" className="py-1 text-center label text-muted-ink">
            {w}
          </li>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <li key={`lead-${i}`} aria-hidden="true" />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1
          const isToday = day === today.getDate()
          return (
            <li
              key={day}
              className={cn(
                'flex min-h-14 flex-col gap-1 rounded-md border-[1.5px] p-1 text-xs',
                isToday ? 'border-ink bg-[#F4F6EE] font-bold' : 'border-[#E4EAD8]',
              )}
            >
              {day}
              <span aria-hidden="true" className="mt-auto flex gap-0.5">
                {roles.map((e) => (
                  <span
                    key={`${e.year}-${e.role}`}
                    className="size-2 rounded-full border border-ink"
                    style={{ backgroundColor: calendarColor(e) }}
                  />
                ))}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-4 label text-muted-ink">{careerCalendar.onTheLineToday}</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-3">
        {roles.map((e) => (
          <li key={`${e.year}-${e.role}`}>
            <RoleChip entry={e} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export function YearView({ visible }: ViewProps) {
  const today = useToday()
  const years = timelineYears(callLog, (today ?? new Date()).getFullYear()).reverse()
  return (
    <ol className="space-y-4">
      {years.map((y) => {
        const started = callLog.filter((e) => e.year === y && visible.has(e.calendar))
        return (
          <li key={y} className="grid gap-2 sm:grid-cols-[5rem_minmax(0,1fr)]">
            <p className="font-display text-xl">{y}</p>
            {started.length > 0 ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {started.map((e) => (
                  <li key={`${e.year}-${e.role}`}>
                    <RoleChip entry={e} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="self-center text-sm text-muted-ink">{careerCalendar.nothingThisYear}</p>
            )}
          </li>
        )
      })}
    </ol>
  )
}
