/*
 * Shared shapes for the world scenes. Every scene is drawn in a 360 × 150
 * viewBox, the same grid as the design canvas, with the ground at y = 150.
 */

export const VIEW_W = 360
export const VIEW_H = 150

const r = (n: number) => Math.round(n * 100) / 100

/** A two-tier pine from `top` down to `base`, as drawn on the design canvas. */
export function pinePath(x: number, top: number, base = VIEW_H) {
  const h = base - top
  const tier = r(top + 0.65 * h)
  return [
    `M${x} ${top}`,
    `L${r(x + 0.42 * h)} ${tier}`,
    `H${r(x + 0.189 * h)}`,
    `L${r(x + 0.357 * h)} ${base}`,
    `H${r(x - 0.357 * h)}`,
    `L${r(x - 0.189 * h)} ${tier}`,
    `H${r(x - 0.42 * h)}`,
    'Z',
  ].join(' ')
}

export function Pine({
  x,
  top,
  base,
  fill,
}: {
  x: number
  top: number
  base?: number
  fill: string
}) {
  return <path d={pinePath(x, top, base)} fill={fill} />
}

/** A round tree: a trunk with a circle of leaves on top. */
export function RoundTree({
  x,
  crownY,
  radius,
  base = VIEW_H,
  fill,
}: {
  x: number
  crownY: number
  radius: number
  base?: number
  fill: string
}) {
  return (
    <g fill={fill}>
      <rect x={x - 3} y={crownY + radius * 0.15} width="6" height={base - crownY - radius * 0.15} />
      <circle cx={x} cy={crownY} r={radius} />
    </g>
  )
}

/** Code tucked into the landscape. */
export function CodeText({
  x,
  y,
  children,
  fill,
  size = 10,
  opacity = 0.8,
  anchor = 'start',
}: {
  x: number
  y: number
  children: string
  fill: string
  size?: number
  opacity?: number
  anchor?: 'start' | 'middle'
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={fill}
      opacity={opacity}
      fontFamily="var(--font-mono)"
      fontSize={size}
      fontWeight="600"
    >
      {children}
    </text>
  )
}

export function Stars({ points }: { points: [number, number][] }) {
  return (
    <g fill="var(--paper)" opacity="0.6">
      {points.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.2" />
      ))}
    </g>
  )
}
