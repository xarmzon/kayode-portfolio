import type { ReactNode } from 'react'
import { river as riverCopy } from '@/content'
import { cn } from '@/lib/utils'
import { river, type Orientation } from './geometry'

/**
 * The river itself, with its four stops labelled. Shared by the static
 * launcher and the toy, so the toy loads into exactly the same picture.
 * `children` draws on top in the river's own coordinates (the packets).
 */
export function RiverScene({
  orientation,
  className,
  pathRef,
  landed = false,
  children,
}: {
  orientation: Orientation
  className?: string
  pathRef?: React.Ref<SVGPathElement>
  landed?: boolean
  children?: ReactNode
}) {
  const r = river[orientation]
  return (
    <svg
      viewBox={r.viewBox}
      className={cn('w-full', className)}
      role="img"
      aria-label={riverCopy.stops.join(' → ')}
    >
      <path d={r.path} fill="none" stroke="#0F3A2A" strokeWidth="44" strokeLinecap="round" />
      <path
        ref={pathRef}
        d={r.path}
        fill="none"
        stroke="var(--signal)"
        strokeWidth="3"
        strokeDasharray="2 10"
        strokeLinecap="round"
        opacity="0.7"
      />
      <RiverStops orientation={orientation} landed={landed} />
      {children}
    </svg>
  )
}

/** Stop markers and labels, placed along the path by measuring it once. */
function RiverStops({ orientation, landed }: { orientation: Orientation; landed: boolean }) {
  const r = river[orientation]
  const points = orientation === 'across' ? acrossStops : downStops
  return (
    <g>
      {points.map(([x, y], i) => {
        const isBusiness = i === r.stops.length - 1
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r="18"
              fill="#08100B"
              stroke={isBusiness && landed ? 'var(--signal)' : 'var(--rule)'}
              strokeWidth="4"
              className={isBusiness && landed ? 'river-bank-lit' : undefined}
            />
            <text
              x={orientation === 'across' ? x : x + 34}
              y={orientation === 'across' ? y + (i % 2 ? -32 : 46) : y + 6}
              textAnchor={orientation === 'across' ? 'middle' : 'start'}
              fill="var(--paper)"
              fontFamily="var(--font-mono)"
              fontSize={orientation === 'across' ? 18 : 22}
              fontWeight="600"
              letterSpacing="0.08em"
            >
              {riverCopy.stops[i]?.toUpperCase()}
            </text>
          </g>
        )
      })}
    </g>
  )
}

/**
 * Stop points along each path at 0, 0.33, 0.66 and 1 of its length, measured
 * in the browser with getPointAtLength (not available while prerendering).
 */
const acrossStops: [number, number][] = [
  [60, 110],
  [365, 120],
  [662, 65],
  [940, 100],
]
const downStops: [number, number][] = [
  [100, 50],
  [114, 230],
  [61, 406],
  [100, 590],
]
