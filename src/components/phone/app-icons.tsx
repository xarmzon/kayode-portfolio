/*
 * KayodeOS app icons: inline stroke SVGs from the design canvas. Decorative;
 * the app's name always sits beside or under its icon.
 */

type IconProps = { className?: string }

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export function TrailIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M5 19c3-6 5 0 8-6s4-3 6-8" strokeDasharray="1 3.5" strokeWidth={2.2} />
      <circle cx="5" cy="19" r="2" fill="currentColor" stroke="none" />
      <circle cx="19" cy="5" r="2" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function FilesIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </svg>
  )
}

export function TerminalIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M7 10l3 2-3 2M12 15h5" />
    </svg>
  )
}

export function ToolkitIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
    </svg>
  )
}

export function ClassroomIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" />
    </svg>
  )
}

export function RingIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M6 3h3l2 5-2 1a11 11 0 0 0 6 6l1-2 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z" />
    </svg>
  )
}

export function CvIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M7 3h7l5 5v13H7z" />
      <path d="M14 3v5h5M10 13h6M10 17h6" />
    </svg>
  )
}

export function SearchIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-4.2-4.2" />
    </svg>
  )
}

/** The calendar app icon: month on top, today's day number below. */
export function CalendarTile({
  month,
  day,
  className,
}: {
  month: string
  day: string
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={`flex flex-col overflow-hidden rounded-[24%] border-2 border-ink bg-white ${className ?? ''}`}
    >
      <span className="flex h-[30%] items-center justify-center bg-signal font-mono text-[0.55em] font-semibold text-ink uppercase">
        {month}
      </span>
      <span className="flex flex-1 items-center justify-center font-display text-[1.4em] text-ink">
        {day}
      </span>
    </span>
  )
}
