import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { cvDownload as copy, site } from '@/content'
import { CV_FILE_NAME, fetchCv, saveFile } from '@/lib/cv-download'

/** After this long, say that it is the connection and that it is still coming. */
const SLOW_MS = 5_000
/** How long the "downloaded" notice stays. */
const DONE_MS = 12_000

type Stage = 'idle' | 'loading' | 'done' | 'failed'

/**
 * Tells visitors what is happening when they ask for the CV, with real
 * progress. It catches clicks on every link to the CV, so no button needs its
 * own code, and more clicks while it loads do not start it again. It is in the
 * main bundle because a slow connection is exactly when it matters. Without
 * JavaScript, or when opened in a new tab, the links simply work as links.
 */
export function CvDownload() {
  const [stage, setStage] = useState<Stage>('idle')
  const [progress, setProgress] = useState<number | null>(null)
  const [slow, setSlow] = useState(false)
  const request = useRef<AbortController | null>(null)

  async function start() {
    if (request.current) return // already on its way
    const controller = new AbortController()
    request.current = controller
    setStage('loading')
    setProgress(null)
    setSlow(false)
    const slowTimer = window.setTimeout(() => setSlow(true), SLOW_MS)
    try {
      saveFile(await fetchCv(setProgress, controller.signal), CV_FILE_NAME)
      setStage('done')
    } catch {
      setStage(controller.signal.aborted ? 'idle' : 'failed')
    } finally {
      window.clearTimeout(slowTimer)
      request.current = null
    }
  }

  const onClick = useEffectEvent((e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0) return
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const link = e.target instanceof Element ? e.target.closest('a') : null
    if (link?.getAttribute('href') !== site.cvPath) return
    e.preventDefault()
    void start()
  })

  useEffect(() => {
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('click', onClick)
      request.current?.abort()
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('cv-loading', stage === 'loading')
    if (stage !== 'done') return
    const id = window.setTimeout(() => setStage('idle'), DONE_MS)
    return () => window.clearTimeout(id)
  }, [stage])

  const percent = progress === null ? null : Math.round(progress * 100)
  const text = {
    idle: null,
    loading: { title: copy.loading, note: slow ? copy.slow : copy.wait },
    done: { title: copy.done, note: copy.doneNote },
    failed: { title: copy.failed, note: copy.failedNote },
  }[stage]

  return (
    <section
      aria-label={copy.label}
      className={
        text
          ? 'cv-notice fixed inset-x-4 bottom-24 z-[60] rounded-3xl border-2 border-rule bg-ink p-4 text-paper shadow-window md:inset-x-auto md:bottom-6 md:left-6 md:w-88'
          : undefined
      }
    >
      {/* Always on the page, so screen readers hear each change. */}
      <div role="status">
        {text && (
          <>
            <p className="font-bold">{text.title}</p>
            <p className="mt-0.5 text-sm text-muted-dark">{text.note}</p>
          </>
        )}
      </div>
      {stage === 'loading' && (
        <div className="mt-3 flex items-center gap-3">
          <div
            role="progressbar"
            aria-label={copy.loading}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent ?? undefined}
            className="h-2 flex-1 overflow-hidden rounded-pill bg-rule"
          >
            <div
              className={percent === null ? 'cv-waiting h-full bg-lime' : 'cv-bar h-full bg-lime'}
              style={percent === null ? undefined : { transform: `scaleX(${progress})` }}
            />
          </div>
          {percent !== null && (
            <span aria-hidden="true" className="label tabular-nums">
              {percent}%
            </span>
          )}
        </div>
      )}
      {stage === 'loading' && (
        <button
          type="button"
          onClick={() => request.current?.abort()}
          className="mt-1 min-h-11 text-sm text-muted-dark underline hover:text-lime"
        >
          {copy.cancel}
        </button>
      )}
      {(stage === 'done' || stage === 'failed') && (
        <div className="mt-3 flex flex-wrap gap-2">
          {stage === 'failed' && (
            <button
              type="button"
              onClick={() => void start()}
              className="min-h-11 rounded-pill bg-lime px-4 font-bold text-ink hover:brightness-105"
            >
              {copy.again}
            </button>
          )}
          {/* Some in-app browsers cannot save a file from a page; this link always works. */}
          <a
            href={`${site.cvPath}?view`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center rounded-pill border-2 border-rule px-4 font-bold hover:border-paper"
          >
            {copy.direct}
          </a>
          <button
            type="button"
            onClick={() => setStage('idle')}
            className="min-h-11 px-3 text-sm text-muted-dark underline hover:text-lime"
          >
            {copy.close}
          </button>
        </div>
      )}
    </section>
  )
}
