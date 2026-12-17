import { useEffect, useEffectEvent, useReducer, useRef, useState } from 'react'
import { chipRows, rush, toolJobs } from '@/content'
import {
  GAME_MS,
  RUSH_LINES,
  currentCall,
  multiplier,
  readBest,
  rushDeck,
  rushReady,
  rushReducer,
  saveBest,
  secondsLeft,
  shuffle,
  type RushLine,
} from '@/lib/rush'
import { cn } from '@/lib/utils'

const zohoApps = chipRows.find((r) => r.label === 'Zoho')?.chips ?? []
const deck = rushDeck(toolJobs, zohoApps)

/**
 * Switchboard Rush, in a modal dialog: a ready screen, 30 seconds of calls,
 * then a score card to share. Lazy-loaded by RushLauncher, which only offers
 * it when motion is allowed. Escape closes it at any point.
 */
export function SwitchboardRush({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const firstLine = useRef<HTMLButtonElement>(null)
  const again = useRef<HTMLButtonElement>(null)
  const [state, dispatch] = useReducer(rushReducer, rushReady)
  const [now, setNow] = useState(0)
  const [best, setBest] = useState(0)
  const [newBest, setNewBest] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  // The game clock: ten ticks a second while playing.
  const onTick = useEffectEvent(() => {
    const t = performance.now()
    setNow(t)
    dispatch({ type: 'tick', now: t })
    if (t >= state.startedAt + GAME_MS) {
      const previous = readBest()
      setBest(saveBest(state.score))
      setNewBest(state.score > previous && state.score > 0)
      requestAnimationFrame(() => again.current?.focus())
    }
  })
  useEffect(() => {
    if (state.phase !== 'playing') return
    const id = window.setInterval(onTick, 100)
    return () => window.clearInterval(id)
  }, [state.phase])

  function start() {
    const t = performance.now()
    setNow(t)
    setCopied(false)
    dispatch({ type: 'start', now: t, deck: shuffle(deck) })
    requestAnimationFrame(() => firstLine.current?.focus())
  }

  /** `at` is the event's timeStamp: the same clock as performance.now(). */
  function patch(line: RushLine, at: number) {
    dispatch({ type: 'patch', now: at, line })
  }

  async function share() {
    const text = rush.shareText
      .replace('{patched}', String(state.patched))
      .replace('{score}', state.score.toLocaleString('en'))
    const url = `${window.location.origin}/map`
    try {
      if (navigator.share) {
        await navigator.share({ title: rush.title, text, url })
        return
      }
      await navigator.clipboard.writeText(`${text} ${url}`)
      setCopied(true)
    } catch {
      // Share sheet closed, or no clipboard: nothing to do.
    }
  }

  const call = currentCall(state)
  const playing = state.phase === 'playing'
  const seconds = secondsLeft(state, now)

  return (
    <dialog
      ref={dialog}
      aria-labelledby="rush-title"
      onClose={onClose}
      onKeyDown={(e) => {
        const line = RUSH_LINES[Number(e.key) - 1]
        if (playing && line) patch(line, e.timeStamp)
      }}
      className="m-auto w-[min(36rem,calc(100%-2rem))] rounded-3xl border-2 border-rule bg-ink p-0 text-paper shadow-window backdrop:bg-ink/75"
    >
      <div className="flex items-center justify-between gap-3 border-b-2 border-rule px-5 py-3 label">
        <h2 id="rush-title" className="text-lime">
          {rush.title} · 0:{String(seconds).padStart(2, '0')}
        </h2>
        <p className="tabular-nums" aria-live="off">
          {rush.score} {state.score.toLocaleString('en')}
          {state.streak > 1 && ` · x${multiplier(state.streak)}`}
        </p>
      </div>

      {state.phase === 'ready' && (
        <div className="p-5 md:p-7">
          <p>{rush.intro}</p>
          <p className="mt-2 text-sm text-muted-dark">{rush.how}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={start}
              className="min-h-11 rounded-pill bg-lime px-6 font-bold text-ink hover:brightness-105"
            >
              {rush.start}
            </button>
            <CloseButton onClick={() => dialog.current?.close()} />
          </div>
        </div>
      )}

      {playing && call && (
        <div className="p-5 md:p-7">
          <div key={state.index} className="rush-call rounded-2xl bg-panel p-4" aria-live="polite">
            <p className="label text-muted-dark">{rush.needs}</p>
            <p className="font-display text-3xl">{call.label}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-pill bg-rule" aria-hidden="true">
              <div
                className="rush-drain h-full bg-signal"
                style={{ animationDuration: `${state.callMs}ms` }}
              />
            </div>
          </div>
          <p className="mt-3 h-5 text-sm" aria-live="polite">
            {state.last && (
              <span
                key={state.index}
                className={cn(
                  'rush-result',
                  state.last.kind === 'right' ? 'text-lime' : 'text-alert',
                )}
              >
                {state.last.kind === 'right'
                  ? `${rush.right} +${state.last.points}`
                  : state.last.kind === 'wrong'
                    ? rush.wrong
                    : rush.drop}
              </span>
            )}
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {RUSH_LINES.map((line, i) => (
              <button
                key={line}
                ref={i === 0 ? firstLine : undefined}
                type="button"
                onClick={(e) => patch(line, e.timeStamp)}
                className="rush-jack relative flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-rule font-bold hover:border-lime"
              >
                {state.last?.line === line && (
                  // Remounted on each patch, so the flash plays every time.
                  <span
                    key={state.index}
                    aria-hidden="true"
                    className={cn('rush-flash absolute inset-0 rounded-2xl', state.last.kind)}
                  />
                )}
                <span
                  aria-hidden="true"
                  className="size-6 rounded-full border-[5px] border-lime bg-[#08100B]"
                />
                <span>{line}</span>
                <span className="label text-muted-dark" aria-hidden="true">
                  {i + 1}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {state.phase === 'over' && (
        <div className="p-5 md:p-7" aria-live="polite">
          <p className="label text-lime">{rush.timeUp}</p>
          <p className="mt-1 font-display text-5xl tabular-nums">
            {state.score.toLocaleString('en')}
          </p>
          {newBest && <p className="mt-1 font-bold text-lime">{rush.newBest}</p>}
          <dl className="mt-4 divide-y-[1.5px] divide-dashed divide-rule">
            {[
              [rush.patched, state.patched],
              [rush.dropped, state.missed],
              [rush.bestStreak, state.bestStreak],
              [rush.best, best.toLocaleString('en')],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 py-2">
                <dt className="label text-muted-dark">{label}</dt>
                <dd className="font-display text-xl tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={share}
              className="min-h-11 rounded-pill bg-lime px-5 font-bold text-ink hover:brightness-105"
            >
              {rush.share}
            </button>
            <button
              ref={again}
              type="button"
              onClick={start}
              className="min-h-11 rounded-pill border-2 border-paper px-5 font-bold hover:bg-white/10"
            >
              {rush.again}
            </button>
            <CloseButton onClick={() => dialog.current?.close()} />
          </div>
          {copied && <p className="mt-3 text-sm text-muted-dark">{rush.copied}</p>}
        </div>
      )}
    </dialog>
  )
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 rounded-pill border-2 border-rule px-5 font-bold hover:border-paper"
    >
      {rush.close}
    </button>
  )
}
