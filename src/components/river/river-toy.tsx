import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { river as riverCopy } from '@/content'
import { ChapterLink } from '@/components/chapter-link'
import { motionAllowed } from '@/lib/motion-flag'
import { logPackets } from '@/lib/call-log'
import { river, rideProgress, type Orientation } from './geometry'
import { RiverScene } from './river-scene'

type Packet = { id: number; startedAt: number }

const MAX_IN_FLIGHT = 5

/**
 * The river toy, loaded only when the visitor first presses "Send a packet".
 * Packets ride the river's own SVG path from users to business and land on
 * the far bank. With reduced motion it becomes step by step: one packet
 * moves a stop at a time with a Next button. The first landing lights Line 03.
 */
export default function RiverToy({
  orientation,
  sendOnMount,
  sceneClassName,
}: {
  orientation: Orientation
  sendOnMount: boolean
  sceneClassName?: string
}) {
  const calm = !motionAllowed()
  const path = useRef<SVGPathElement>(null)
  const [packets, setPackets] = useState<Packet[]>([])
  const [positions, setPositions] = useState<Record<number, { x: number; y: number }>>({})
  const [delivered, setDelivered] = useState(0)
  const [step, setStep] = useState<number | null>(null)
  // Calm mode: where the stepping packet sits, measured in the click handlers.
  const [stepPoint, setStepPoint] = useState<{ x: number; y: number } | null>(null)
  const nextId = useRef(0)

  const pointAt = (fraction: number) => {
    const p = path.current
    if (!p) return { x: 0, y: 0 }
    const pt = p.getPointAtLength(p.getTotalLength() * fraction)
    return { x: pt.x, y: pt.y }
  }

  function send() {
    if (calm) {
      setStep(0)
      setStepPoint(pointAt(0))
      return
    }
    setPackets((ps) =>
      ps.length >= MAX_IN_FLIGHT
        ? ps
        : [...ps, { id: nextId.current++, startedAt: performance.now() }],
    )
  }

  // The first press already happened (it loaded this chunk): send that packet.
  const sentFirst = useRef(false)
  const sendFirst = useEffectEvent(() => {
    if (sendOnMount && !sentFirst.current) {
      sentFirst.current = true
      send()
    }
  })
  useEffect(() => sendFirst(), [])

  const measure = useEffectEvent((fraction: number) => pointAt(fraction))

  // Move every packet in flight along the path; land the ones that arrive.
  useEffect(() => {
    if (packets.length === 0) return
    let frame = 0
    const tick = (now: number) => {
      const landed: number[] = []
      const next: Record<number, { x: number; y: number }> = {}
      for (const p of packets) {
        const t = rideProgress(p.startedAt, now)
        next[p.id] = measure(t)
        if (t >= 1) landed.push(p.id)
      }
      setPositions(next)
      if (landed.length) {
        setPackets((ps) => ps.filter((p) => !landed.includes(p.id)))
        setDelivered((n) => n + landed.length)
        logPackets(landed.length)
      } else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [packets])

  function nextStep() {
    if (step === null) return
    const stops = river[orientation].stops
    if (step + 1 >= stops.length - 1) {
      // The last hop lands on the business bank.
      setStep(null)
      setStepPoint(null)
      setDelivered((n) => n + 1)
      logPackets(1)
    } else {
      setStep(step + 1)
      setStepPoint(pointAt(stops[step + 1] ?? 0))
    }
  }

  return (
    <div>
      <RiverScene
        orientation={orientation}
        pathRef={path}
        landed={delivered > 0}
        className={sceneClassName}
      >
        {packets.map((p) => {
          const at = positions[p.id]
          return at ? <Packet key={p.id} x={at.x} y={at.y} /> : null
        })}
        {stepPoint && <Packet x={stepPoint.x} y={stepPoint.y} />}
      </RiverScene>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {step === null ? (
          <button
            type="button"
            onClick={send}
            className="inline-flex min-h-14 items-center gap-2 rounded-pill bg-signal px-6 text-lg font-bold text-ink hover:brightness-95 md:min-h-11 md:text-base"
          >
            {riverCopy.send} <span aria-hidden="true">▸</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={nextStep}
            className="inline-flex min-h-14 items-center gap-2 rounded-pill bg-lime px-6 text-lg font-bold text-ink md:min-h-11 md:text-base"
          >
            {riverCopy.next} <span aria-hidden="true">→</span>
          </button>
        )}
        <p aria-live="polite" className="label text-muted-dark">
          {riverCopy.delivered.replace('{n}', String(delivered))} · {riverCopy.note}
        </p>
      </div>

      {delivered > 0 && (
        <p className="mt-4 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-pill bg-ink px-3 py-1.5 label text-lime ring-1 ring-rule">
            <span aria-hidden="true" className="size-1.75 rounded-full bg-signal" />
            {riverCopy.lit}
          </span>
          <ChapterLink
            slug="garden"
            className="font-semibold text-lime underline underline-offset-4"
          >
            {riverCopy.onward} →
          </ChapterLink>
        </p>
      )}
    </div>
  )
}

/** A packet: a leaf riding the current. */
function Packet({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      <circle r="16" fill="var(--lime)" opacity="0.25" />
      <path d="M-10 0 q 10 -14 20 0 q -10 10 -20 0" fill="var(--lime)" />
    </g>
  )
}
