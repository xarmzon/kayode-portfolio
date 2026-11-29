import { lazy, Suspense, useState } from 'react'
import { careerCalendar, site } from '@/content'
import { OsWindow } from '@/components/os-window'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { calendarRows, type CalendarId } from './timeline'
import { TimelineView } from './timeline-view'
import { useToday } from './use-today'

// Day, Week, Month and Year load only when their tab is opened.
const loadViews = () => import('./other-views')
const DayView = lazy(() => loadViews().then((m) => ({ default: m.DayView })))
const WeekView = lazy(() => loadViews().then((m) => ({ default: m.WeekView })))
const MonthView = lazy(() => loadViews().then((m) => ({ default: m.MonthView })))
const YearView = lazy(() => loadViews().then((m) => ({ default: m.YearView })))

type View = keyof typeof careerCalendar.views
const viewOrder: View[] = ['day', 'week', 'month', 'year', 'timeline']

/**
 * The KayodeOS Career Calendar: every role as an event, coloured by calendar,
 * in Day, Week, Month, Year and Timeline views. Timeline is the default.
 */
export function CareerCalendar() {
  const [visible, setVisible] = useState<ReadonlySet<CalendarId>>(
    () => new Set(calendarRows.map((r) => r.id)),
  )
  const toggle = (id: CalendarId) =>
    setVisible((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <Tabs defaultValue="timeline" className="gap-0">
      <OsWindow
        title={careerCalendar.title}
        route="/calendar"
        tone="paper"
        toolbar={
          <TabsList className="h-auto w-full justify-between gap-0.5 rounded-pill border-[1.5px] border-ink bg-paper p-0.5 group-data-horizontal/tabs:h-auto sm:w-fit">
            {viewOrder.map((v) => (
              <TabsTrigger
                key={v}
                value={v}
                className="h-auto min-h-9 flex-1 rounded-pill px-1 font-mono text-[0.625rem] font-semibold tracking-[0.02em] text-ink/70 uppercase not-data-active:hover:text-ink sm:flex-none sm:px-3 sm:text-[0.6875rem] sm:tracking-[0.1em] data-active:bg-ink data-active:text-lime data-active:hover:text-lime"
              >
                {careerCalendar.views[v]}
              </TabsTrigger>
            ))}
          </TabsList>
        }
      >
        <div className="grid md:grid-cols-[12rem_minmax(0,1fr)]">
          <Sidebar visible={visible} onToggle={toggle} />
          <div className="min-w-0 bg-white p-4 md:p-5">
            <Suspense fallback={<p className="label text-muted-ink">…</p>}>
              <TabsContent value="timeline">
                <TimelineView visible={visible} />
              </TabsContent>
              <TabsContent value="year">
                <YearView visible={visible} />
              </TabsContent>
              <TabsContent value="month">
                <MonthView visible={visible} />
              </TabsContent>
              <TabsContent value="week">
                <WeekView visible={visible} />
              </TabsContent>
              <TabsContent value="day">
                <DayView visible={visible} />
              </TabsContent>
            </Suspense>
          </div>
        </div>
      </OsWindow>
    </Tabs>
  )
}

function Sidebar({
  visible,
  onToggle,
}: {
  visible: ReadonlySet<CalendarId>
  onToggle: (id: CalendarId) => void
}) {
  return (
    <div className="flex flex-col gap-5 border-b-2 border-ink p-4 md:border-r-2 md:border-b-0">
      <a
        href={`mailto:${site.email}`}
        className="inline-flex min-h-11 items-center gap-2 self-start rounded-pill border-2 border-ink bg-white px-4 text-sm font-bold shadow-window hover:bg-lime"
      >
        <span aria-hidden="true">＋</span> {careerCalendar.bookCall}
      </a>
      <MiniMonth />
      <fieldset>
        <legend className="mb-2 label text-muted-ink">{careerCalendar.myCalendars}</legend>
        <div className="flex flex-wrap gap-x-4 md:flex-col">
          {calendarRows.map((row) => (
            <label
              key={row.id}
              className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm md:min-h-9"
            >
              <input
                type="checkbox"
                checked={visible.has(row.id)}
                onChange={() => onToggle(row.id)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="flex size-4 items-center justify-center rounded border-[1.5px] border-ink text-[0.625rem] leading-none text-paper peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
              >
                {visible.has(row.id) ? '✓' : ''}
              </span>
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full border border-ink"
                style={{ backgroundColor: row.color }}
              />
              {careerCalendar.calendars[row.id]}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

/** This month with today marked. Shown once the browser knows the date. */
function MiniMonth() {
  const today = useToday()
  if (!today) return null
  const first = new Date(today.getFullYear(), today.getMonth(), 1)
  const days = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const lead = (first.getDay() + 6) % 7
  return (
    <div aria-hidden="true" className="hidden md:block">
      <p className="mb-1.5 text-sm font-bold">
        {today.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
      </p>
      <div className="grid grid-cols-7 gap-0.5 text-center text-[0.6875rem]">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={i} className="py-1 font-mono text-[0.5625rem] text-muted-ink">
            {d}
          </span>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`l${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => (
          <span
            key={i}
            className={cn(
              'rounded-full py-1',
              i + 1 === today.getDate() && 'bg-signal font-bold text-ink',
            )}
          >
            {i + 1}
          </span>
        ))}
      </div>
    </div>
  )
}
