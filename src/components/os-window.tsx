import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type WindowTone = 'lime' | 'white' | 'paper' | 'dark'

const tones: Record<WindowTone, { window: string; bar: string; route: string }> = {
  lime: {
    window: 'bg-lime text-ink',
    bar: 'border-[#D3DAC6] bg-white/70',
    route: 'text-muted-ink',
  },
  white: {
    window: 'bg-white text-ink',
    bar: 'border-[#D3DAC6] bg-white/70',
    route: 'text-muted-ink',
  },
  paper: {
    window: 'bg-paper text-ink',
    bar: 'border-[#D3DAC6] bg-white/70',
    route: 'text-muted-ink',
  },
  dark: {
    window: 'bg-ink/95 text-paper ring-1 ring-rule',
    bar: 'border-rule bg-panel',
    route: 'text-muted-dark',
  },
}

type Props = {
  /** Shown in the title bar, e.g. "YALO — Line 01". */
  title: string
  /** The page's route, shown at the right of the title bar. */
  route: string
  tone?: WindowTone
  /** Controls shown at the right of the title bar, in place of the route. */
  toolbar?: ReactNode
  className?: string
  children: ReactNode
}

/**
 * A KayodeOS window: three title-bar dots, a title and the route. Every card
 * on the site is one of these.
 */
export function OsWindow({ title, route, tone = 'dark', toolbar, className, children }: Props) {
  const t = tones[tone]
  return (
    <article
      className={cn('overflow-hidden rounded-[1.625rem] shadow-window', t.window, className)}
    >
      <div
        className={cn(
          'flex flex-wrap items-center gap-3 border-b-[1.5px] px-4 py-3 md:px-5',
          t.bar,
        )}
      >
        <span aria-hidden="true" className="flex shrink-0 gap-1.75">
          <span className="size-3 rounded-full bg-alert" />
          <span className="size-3 rounded-full bg-lime ring-1 ring-ink/10" />
          <span className="size-3 rounded-full bg-signal" />
        </span>
        <span className="min-w-0 truncate text-sm font-bold">{title}</span>
        {toolbar ? (
          // On phones the toolbar takes its own row under the title.
          <div className="min-w-0 basis-full sm:ml-auto sm:basis-auto">{toolbar}</div>
        ) : (
          <span
            className={cn('ml-auto hidden shrink-0 label normal-case sm:inline', t.route)}
            translate="no"
          >
            {route}
          </span>
        )}
      </div>
      {children}
    </article>
  )
}
