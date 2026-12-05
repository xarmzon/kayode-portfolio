import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { chipRows, switchRoom, toolJobs, tools } from '@/content'
import { cn } from '@/lib/utils'

/** Every job a tool was used at, in a fixed order down the jobs column. */
const jobs = [
  ...new Set([
    'YALO',
    'Penaid',
    'Cousant',
    'Mayovest',
    'Naurix',
    ...Object.values(toolJobs).flat(),
  ]),
].filter((job) => Object.values(toolJobs).some((where) => where.includes(job)))

type Cable = { d: string; job: string }

/**
 * Chapter 07: the toolkit. On desktop, hovering or focusing a tool snaps
 * cables out to the jobs it was used at; on phones, tapping a tool reveals
 * its jobs under it. With reduced motion or without JavaScript every tool
 * simply lists its jobs.
 */
export function ToolkitCables() {
  const box = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<string | null>(null)
  const [cables, setCables] = useState<Cable[]>([])

  // Draw cables from the active tool to its jobs' jacks, measured on screen.
  useLayoutEffect(() => {
    const root = box.current
    if (!root || !active) return setCables([])
    const draw = () => {
      const from = root.querySelector<HTMLElement>(`[data-tool="${CSS.escape(active)}"]`)
      const base = root.getBoundingClientRect()
      if (!from) return setCables([])
      const a = from.getBoundingClientRect()
      const x1 = a.right - base.left
      const y1 = a.top + a.height / 2 - base.top
      setCables(
        (toolJobs[active] ?? []).flatMap((job) => {
          const jack = root.querySelector<HTMLElement>(`[data-job="${CSS.escape(job)}"]`)
          if (!jack || jack.offsetParent === null) return []
          const b = jack.getBoundingClientRect()
          const x2 = b.left + b.width / 2 - base.left
          const y2 = b.top + b.height / 2 - base.top
          const bend = Math.max(40, (x2 - x1) * 0.5)
          return [{ job, d: `M${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}` }]
        }),
      )
    }
    draw()
    window.addEventListener('resize', draw)
    return () => window.removeEventListener('resize', draw)
  }, [active])

  const live = new Set(active ? (toolJobs[active] ?? []) : [])

  return (
    <div
      ref={box}
      className="relative mt-8 md:grid md:grid-cols-[minmax(0,1fr)_11rem] md:gap-10"
      onMouseLeave={() => setActive(null)}
    >
      {/* Above the cables, so they pass behind the text. */}
      <div className="relative z-10">
        <p className="motion-only mb-4 label text-muted-dark">{switchRoom.toolHint}</p>
        <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {tools.map((tool) => (
            <Tool
              key={tool.name}
              name={tool.name}
              active={active}
              onActivate={setActive}
              className="rounded-lg border-[1.5px] border-transparent px-3 py-2 hover:border-rule"
            >
              <span className="block font-semibold">{tool.name}</span>
              <span className="block text-sm text-muted-dark">{tool.use}</span>
            </Tool>
          ))}
        </div>
        {chipRows.map((row) => (
          <div key={row.label} className="mt-6">
            <h2 className="label text-lime">{row.label}</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {row.chips.map((chip) => (
                <li key={chip}>
                  <Tool
                    name={chip}
                    active={active}
                    onActivate={setActive}
                    className="rounded-2xl border-[1.5px] border-rule px-3 py-1 text-sm"
                  >
                    {chip}
                  </Tool>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* The jobs, each with a jack the cables plug into (desktop). */}
      <div aria-hidden="true" className="relative z-10 hidden md:block">
        <div className="motion-only">
          <h2 className="label text-muted-dark">{switchRoom.jobsHeading}</h2>
          <ul className="sticky top-28 mt-3 flex flex-col gap-4">
            {jobs.map((job) => (
              <li key={job} className="flex items-center gap-3">
                <span
                  data-job={job}
                  className={cn(
                    'size-5 shrink-0 rounded-full border-[3px] bg-ink transition-colors',
                    live.has(job) ? 'border-signal shadow-[0_0_12px_var(--signal)]' : 'border-rule',
                  )}
                />
                <span
                  className={cn('font-semibold', live.has(job) ? 'text-paper' : 'text-muted-dark')}
                >
                  {job}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hidden size-full overflow-visible md:block"
      >
        {cables.map((c) => (
          <path
            key={`${active}-${c.job}`}
            d={c.d}
            pathLength={1}
            className="tool-cable"
            fill="none"
            stroke="var(--signal)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
      </svg>
    </div>
  )
}

/**
 * One tool or chip. Tools with known jobs are buttons that light the cables;
 * the rest are plain text. Defined at the top level so React keeps the same
 * button (and its focus) between renders.
 */
function Tool({
  name,
  active,
  onActivate,
  className,
  children,
}: {
  name: string
  active: string | null
  onActivate: (name: string | null) => void
  className?: string
  children: ReactNode
}) {
  const where = toolJobs[name]
  if (!where) return <div className={className}>{children}</div>
  const isActive = active === name
  return (
    <button
      type="button"
      data-tool={name}
      aria-expanded={isActive}
      onMouseEnter={() => onActivate(name)}
      onFocus={() => onActivate(name)}
      onClick={() => onActivate(isActive ? null : name)}
      className={cn(
        'tool-button w-full text-left transition-colors',
        className,
        isActive && 'border-signal text-paper',
      )}
    >
      {children}
      <span className="tool-jobs mt-1 block label text-[0.625rem] text-signal">
        {where.join(' · ')}
      </span>
    </button>
  )
}
