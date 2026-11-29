/*
 * Patch panel geometry, in the design canvas's 1000 × 240 grid: three
 * company jacks and the users jack in a row at y = 72, cables hanging
 * between them.
 */

export const PANEL_W = 1000
export const PANEL_H = 240
export const JACK_Y = 72
export const USERS_X = 875
/** Where an unplugged cable's plug hangs below its jack. */
export const LOOSE_Y = 196

export type Point = { x: number; y: number }

/** A cable from a company jack to its plug, sagging under its own weight. */
export function cablePath(fromX: number, plug: Point) {
  const sag = Math.max(40, Math.abs(plug.x - fromX) * 0.55)
  const c1y = Math.min(PANEL_H, JACK_Y + sag)
  const c2y = Math.min(PANEL_H, plug.y + sag * 0.6)
  return `M${round(fromX)} ${JACK_Y} C ${round(fromX)} ${round(c1y)}, ${round(plug.x)} ${round(c2y)}, ${round(plug.x)} ${round(plug.y)}`
}

/** The plug's resting place before it is patched: straight under its jack. */
export function loosePlug(fromX: number): Point {
  return { x: fromX, y: LOOSE_Y }
}

/** The plug seated in the users jack. */
export const SEATED: Point = { x: USERS_X, y: JACK_Y }

/** Client coordinates to the panel grid, given the panel's on-screen box. */
export function toPanel(clientX: number, clientY: number, box: DOMRect): Point {
  const x = ((clientX - box.left) / box.width) * PANEL_W
  const y = ((clientY - box.top) / box.height) * PANEL_H
  return { x: clamp(x, 0, PANEL_W), y: clamp(y, 0, PANEL_H) }
}

/** Whether a drop at `point` lands in the users jack (within `radiusPx` on screen). */
export function landsInUsersJack(point: Point, box: DOMRect, radiusPx = 48) {
  const dx = ((point.x - USERS_X) / PANEL_W) * box.width
  const dy = ((point.y - JACK_Y) / PANEL_H) * box.height
  return Math.hypot(dx, dy) <= radiusPx
}

/** A point as CSS percentages of the panel, for positioning HTML over the SVG. */
export function toPercent(point: Point) {
  return { left: `${(point.x / PANEL_W) * 100}%`, top: `${(point.y / PANEL_H) * 100}%` }
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const round = (n: number) => Math.round(n * 10) / 10
