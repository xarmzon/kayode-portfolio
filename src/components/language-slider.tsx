import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { languages, switchRoom } from '@/content'
import { cn } from '@/lib/utils'
import { logLanguage } from '@/lib/call-log'

/**
 * Chapter 06: the four languages as a slider. Swipe on phones (scroll-snap),
 * drag or use the arrows on desktop. Whichever card is mostly in view plugs
 * in and types its one-line "ring the line" snippet (a CSS steps animation).
 * With reduced motion or without JavaScript the snippets show in full.
 */
export function LanguageSlider() {
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  // Each language that plugs in counts towards the finale's call log.
  useEffect(() => {
    const lang = languages[active]
    if (lang) logLanguage(lang.name)
  }, [active])
  const drag = useRef<{ x: number; left: number } | null>(null)

  // The card that is most in view is the active one.
  useEffect(() => {
    const root = track.current
    if (!root) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        }
      },
      { root, threshold: 0.6 },
    )
    root.querySelectorAll('[data-index]').forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [])

  function go(index: number) {
    const card = track.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)
    card?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }

  // Desktop: drag with the mouse; scroll-snap settles the card when you let go.
  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || !track.current) return
    drag.current = { x: e.clientX, left: track.current.scrollLeft }
    track.current.style.scrollSnapType = 'none'
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !track.current) return
    track.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x)
  }
  function endDrag() {
    if (!drag.current || !track.current) return
    drag.current = null
    track.current.style.scrollSnapType = ''
  }

  return (
    <div className="mt-8">
      <div
        ref={track}
        tabIndex={0}
        aria-label={switchRoom.heading}
        className="-mx-2 flex snap-x snap-mandatory [scrollbar-width:thin] gap-4 overflow-x-auto scroll-smooth px-2 pb-3 md:cursor-grab md:active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
      >
        {languages.map((lang, i) => {
          const isActive = i === active
          return (
            <article
              key={lang.name}
              data-index={i}
              data-active={isActive}
              className={cn(
                'min-w-0 shrink-0 basis-[85%] snap-center rounded-xl border-2 bg-panel p-6 shadow-window transition-colors md:basis-[62%]',
                isActive ? 'border-signal' : 'border-transparent',
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl">{lang.name}</h2>
                <span
                  className={cn(
                    'inline-flex items-center gap-2 label',
                    isActive ? 'text-signal' : 'text-muted-dark',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'size-3 rounded-full border-2',
                      isActive
                        ? 'border-signal bg-signal shadow-[0_0_10px_var(--signal)]'
                        : 'border-rule',
                    )}
                  />
                  {isActive && switchRoom.pluggedIn}
                </span>
              </div>
              <p className="mt-1 label text-muted-dark">{lang.usedAt.join(' · ')}</p>
              <ul className="mt-4 list-disc space-y-1 pl-5">
                {lang.uses.map((use) => (
                  <li key={use}>{use}</li>
                ))}
              </ul>
              <pre className="mt-4 overflow-x-auto font-mono text-sm text-lime">
                <code
                  // A new key restarts the typing each time the card plugs in.
                  key={isActive ? `on-${active}` : 'off'}
                  className={cn('type-snippet', isActive && 'is-typing')}
                  style={{ '--n': [...lang.snippet].length } as CSSProperties}
                >
                  {lang.snippet}
                </code>
              </pre>
            </article>
          )
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <ol aria-hidden="true" className="flex gap-2">
          {languages.map((lang, i) => (
            <li
              key={lang.name}
              className={cn('h-1.5 w-6 rounded-full', i === active ? 'bg-signal' : 'bg-rule')}
            />
          ))}
        </ol>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label={switchRoom.previous}
            disabled={active === 0}
            onClick={() => go(active - 1)}
            className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-rule hover:border-lime disabled:opacity-40"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            aria-label={switchRoom.next}
            disabled={active === languages.length - 1}
            onClick={() => go(active + 1)}
            className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-rule hover:border-lime disabled:opacity-40"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  )
}
