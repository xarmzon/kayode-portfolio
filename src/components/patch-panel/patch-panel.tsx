import { useRef, useState, useSyncExternalStore, type PointerEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { chapterPath, lines, patchPanel, type Line } from '@/content'
import { cn } from '@/lib/utils'
import {
  cablePath,
  JACK_Y,
  landsInUsersJack,
  loosePlug,
  PANEL_H,
  PANEL_W,
  SEATED,
  toPanel,
  toPercent,
  USERS_X,
  type Point,
} from './geometry'

/** Jack positions and cable colours from the design canvas, left to right. */
const jackX = [125, 375, 625]
const cableColor: Record<Line['id'], string> = {
  yalo: 'var(--signal)',
  penaid: 'var(--lime)',
  cousant: 'var(--paper)',
}

/** How long the live cable pulses before the page glides on, in ms. */
const GLIDE_AFTER_MS = 650
/** Pointer travel, in px, before a press counts as a drag rather than a tap. */
const DRAG_THRESHOLD = 6

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia(reducedMotionQuery)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

type Drag = { id: Line['id']; start: Point; moved: boolean; pointerId: number }

/**
 * Chapter 01's patch panel. Drag a company's plug into THEIR USERS, or tap
 * it (phones, keyboard) to patch it automatically: the cable goes live and
 * the page glides on to that company's chapter. Each plug is a real link,
 * so it works without JavaScript. With reduced motion the cables start
 * connected and a tap goes straight to the chapter.
 */
export function PatchPanel() {
  const navigate = useNavigate()
  const calm = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  )
  const panel = useRef<HTMLDivElement>(null)
  // Set when a press turned into a drag, so the click that follows it is ignored.
  const justDragged = useRef(false)
  const [plugs, setPlugs] = useState<Partial<Record<Line['id'], Point>>>({})
  const [dragging, setDragging] = useState<Drag | null>(null)
  const [live, setLive] = useState<Line['id'] | null>(null)

  const panelLines = lines.map((line, i) => ({ line, x: jackX[i] ?? 125 }))
  const plugAt = (id: Line['id'], x: number): Point =>
    calm || live === id ? SEATED : (plugs[id] ?? loosePlug(x))

  function patch(line: Line) {
    setDragging(null)
    setLive(line.id)
    setPlugs((p) => ({ ...p, [line.id]: SEATED }))
    window.setTimeout(
      () => navigate({ to: '/trail/$chapter', params: { chapter: line.chapter } }),
      GLIDE_AFTER_MS,
    )
  }

  function onPointerDown(e: PointerEvent<HTMLAnchorElement>, line: Line) {
    if (calm || live || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging({
      id: line.id,
      start: { x: e.clientX, y: e.clientY },
      moved: false,
      pointerId: e.pointerId,
    })
  }

  function onPointerMove(e: PointerEvent<HTMLAnchorElement>, line: Line) {
    const box = panel.current?.getBoundingClientRect()
    if (!dragging || dragging.id !== line.id || !box) return
    const moved =
      dragging.moved ||
      Math.hypot(e.clientX - dragging.start.x, e.clientY - dragging.start.y) > DRAG_THRESHOLD
    if (!moved) return
    if (!dragging.moved) setDragging({ ...dragging, moved: true })
    setPlugs((p) => ({ ...p, [line.id]: toPanel(e.clientX, e.clientY, box) }))
  }

  function onPointerUp(e: PointerEvent<HTMLAnchorElement>, line: Line) {
    const box = panel.current?.getBoundingClientRect()
    if (!dragging || dragging.id !== line.id || !box) return
    if (!dragging.moved) return // a tap: the click handler patches it
    justDragged.current = true
    const point = toPanel(e.clientX, e.clientY, box)
    if (landsInUsersJack(point, box)) patch(line)
    else {
      setDragging(null)
      setPlugs((p) => ({ ...p, [line.id]: undefined }))
    }
  }

  return (
    <div className="mt-10 rounded-[1.25rem] border-2 border-rule p-4 md:p-5">
      <p className="flex flex-wrap justify-between gap-2 label text-muted-dark">
        <span>{patchPanel.title}</span>
        <span aria-hidden="true">
          <span className="hidden md:inline">{patchPanel.hintDrag}</span>
          <span className="md:hidden">{patchPanel.hintTap}</span> ↓
        </span>
      </p>

      <div ref={panel} className="relative mt-2 h-60 touch-none select-none">
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${PANEL_W} ${PANEL_H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          {panelLines.map(({ line, x }) => {
            const d = cablePath(x, plugAt(line.id, x))
            const isDragging = dragging?.id === line.id && dragging.moved
            return (
              <g key={line.id}>
                <path
                  d={d}
                  style={{ d: `path("${d}")` }}
                  className={cn('patch-cable', isDragging && 'transition-none')}
                  fill="none"
                  stroke={cableColor[line.id]}
                  strokeWidth="8"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                {live === line.id && (
                  <path
                    d={d}
                    className="patch-pulse"
                    fill="none"
                    stroke="var(--paper)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                )}
              </g>
            )
          })}
        </svg>

        {/* Jack labels and sockets, with the users jack on the right. */}
        {[
          ...panelLines.map(({ line, x }) => ({
            key: line.id,
            x,
            label: line.company,
            short: line.company,
          })),
          { key: 'users', x: USERS_X, label: patchPanel.users, short: patchPanel.usersShort },
        ].map((jack) => (
          <div
            key={jack.key}
            aria-hidden="true"
            className="absolute flex -translate-x-1/2 -translate-y-[calc(100%-1.0625rem)] flex-col items-center gap-3"
            style={toPercent({ x: jack.x, y: JACK_Y })}
          >
            <span className="label text-[0.625rem] whitespace-nowrap md:text-xs">
              <span className="md:hidden">{jack.short}</span>
              <span className="hidden md:inline">{jack.label}</span>
            </span>
            <span
              className={cn(
                'size-8.5 rounded-full border-6 bg-[#08100B]',
                jack.key === 'users'
                  ? live || calm
                    ? 'border-signal shadow-[0_0_16px_var(--signal)]'
                    : 'border-paper'
                  : '',
              )}
              style={
                jack.key !== 'users'
                  ? { borderColor: cableColor[jack.key as Line['id']] }
                  : undefined
              }
            />
          </div>
        ))}

        {/* The plugs: links to each line's chapter, draggable on top. */}
        {panelLines.map(({ line, x }) => {
          const at = plugAt(line.id, x)
          const isDragging = dragging?.id === line.id && dragging.moved
          return (
            <a
              key={line.id}
              href={chapterPath(line.chapter)}
              aria-label={patchPanel.patch.replace('{company}', line.company)}
              className={cn(
                'patch-plug absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full',
                !calm && 'cursor-grab active:cursor-grabbing',
                isDragging && 'transition-none',
              )}
              style={toPercent(at)}
              onPointerDown={(e) => onPointerDown(e, line)}
              onPointerMove={(e) => onPointerMove(e, line)}
              onPointerUp={(e) => onPointerUp(e, line)}
              onPointerCancel={() => {
                // The browser took the gesture over: put the plug back.
                setDragging(null)
                setPlugs((p) => ({ ...p, [line.id]: undefined }))
              }}
              // Links are natively draggable; that would steal the gesture.
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              onClick={(e) => {
                if (calm) return // a plain link: go straight to the chapter
                e.preventDefault()
                if (justDragged.current) {
                  justDragged.current = false
                  return
                }
                if (!live) patch(line)
              }}
            >
              <span
                aria-hidden="true"
                className="size-5 rounded-full border-[3px] border-ink shadow-[0_0_0_3px_var(--panel)]"
                style={{ backgroundColor: cableColor[line.id] }}
              />
            </a>
          )
        })}
      </div>

      <p aria-live="polite" className="mt-2 min-h-5 label text-lime">
        {live &&
          patchPanel.connecting.replace(
            '{company}',
            lines.find((l) => l.id === live)?.company ?? '',
          )}
      </p>
    </div>
  )
}
