import { useId, type CSSProperties, type ReactNode } from 'react'
import { careerCalendar, type CallLogEntry } from '@/content'
import { cn } from '@/lib/utils'
import { calendarRows, promotionLabel, yearsLabel } from './timeline'

export function calendarColor(entry: CallLogEntry) {
  return calendarRows.find((r) => r.id === entry.calendar)?.color ?? 'var(--paper)'
}

/**
 * A role on the calendar. Clicking it opens a popover with the role, the
 * years, one line on the work and the company's site.
 *
 * Uses the browser's own popover (the `popover` attribute), which brings
 * focus handling, Escape and click-outside with no JavaScript. Browsers with
 * CSS anchor positioning place it above the bar; others centre it on screen.
 */
export function EventButton({
  entry,
  className,
  style,
  children,
}: {
  entry: CallLogEntry
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  const id = `event-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`
  const anchor = { '--anchor': `--${id}` } as CSSProperties
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        className={cn(
          'event-trigger flex min-h-11 items-center gap-2 overflow-hidden rounded-md border-[1.5px] border-ink px-2 text-left text-xs font-semibold text-ink hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
          className,
        )}
        style={{ backgroundColor: calendarColor(entry), ...anchor, ...style }}
      >
        {children}
      </button>
      <div
        id={id}
        popover="auto"
        className="event-popover w-80 max-w-[calc(100vw-2rem)] flex-col gap-2.5 rounded-xl border-2 border-ink bg-white p-4 text-left text-sm text-ink shadow-window open:flex"
        style={anchor}
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 rounded border-[1.5px] border-ink"
            style={{ backgroundColor: calendarColor(entry) }}
          />
          <div className="min-w-0">
            <p className="font-bold">{entry.role}</p>
            <p className="label text-muted-ink">
              {yearsLabel(entry)} · {entry.where}
            </p>
            {entry.promotedFrom && (
              <p className="mt-0.5 text-xs font-semibold text-[#36423A]">{promotionLabel(entry)}</p>
            )}
          </div>
        </div>
        <p className="text-[#36423A]">{entry.line}</p>
        {entry.site && (
          <a
            href={entry.site}
            className="inline-flex min-h-11 items-center self-start rounded-pill bg-ink px-4 font-bold text-paper hover:bg-panel"
          >
            {careerCalendar.visit} {new URL(entry.site).host} <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </>
  )
}
