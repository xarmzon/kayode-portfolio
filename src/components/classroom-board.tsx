import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { classroom } from '@/content'
import { motionAllowed } from '@/lib/motion-flag'

/** Time per character, and the pause between lines, in ms. */
const CHAR_MS = 45
const LINE_GAP_MS = 350

/** Each line's typing timing: it starts once the line before it has finished. */
const lines = classroom.board.lines.map((line, i, all) => {
  const n = [...line.code].length
  const start = all
    .slice(0, i)
    .reduce((ms, prev) => ms + [...prev.code].length * CHAR_MS + LINE_GAP_MS, 0)
  const timing = { '--n': n, '--delay': `${start}ms`, '--dur': `${n * CHAR_MS}ms` }
  return { ...line, timing: timing as CSSProperties }
})

/**
 * Chapter 09: the classroom board. "Hello, line" is written in C, Fortran
 * and LaTeX (University of Ilorin), then HTML (Mayovest) and TypeScript
 * (Penaid). It plays once when the board comes into view; tapping it plays the lesson again.
 * The typing is CSS; with reduced motion or without JavaScript every line
 * is simply on the board.
 */
export function ClassroomBoard() {
  const board = useRef<HTMLDivElement>(null)
  // Bumped each time the lesson plays, so the typing animations restart.
  const [take, setTake] = useState(0)

  useEffect(() => {
    const el = board.current
    if (!el || !motionAllowed()) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        setTake(1)
      },
      { threshold: 0.5 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const replay = () => setTake((t) => t + 1)

  return (
    <div className="mt-8">
      <div
        ref={board}
        data-take={take}
        onClick={replay}
        className="classroom-board cursor-pointer rounded-xl border-[6px] border-[#2B2218] bg-[#10251C] p-5 shadow-window md:p-7"
      >
        <p className="label text-lime">{classroom.board.title}</p>
        {/* A new key per take restarts every line's typing. */}
        <ol key={take} className="mt-4 space-y-3">
          {lines.map((line) => (
            <li
              key={line.language}
              className="grid gap-1 md:grid-cols-[14rem_minmax(0,1fr)] md:items-baseline"
            >
              <span className="label text-muted-dark">
                {line.language} · {line.where}
              </span>
              <code className="overflow-x-auto font-mono text-sm text-paper md:text-base">
                <span className="board-line" style={line.timing}>
                  {line.code}
                </span>
              </code>
            </li>
          ))}
        </ol>
      </div>
      <button
        type="button"
        onClick={replay}
        className="motion-only mt-3 inline-flex min-h-11 items-center gap-2 rounded-pill border-[1.5px] border-rule px-4 label hover:border-lime"
      >
        <span aria-hidden="true">↻</span> {classroom.board.replay}
      </button>
    </div>
  )
}
