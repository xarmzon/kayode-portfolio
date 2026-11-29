import type { CSSProperties } from 'react'
import { boot, chapters } from '@/content'

/**
 * Chapter 00's operator boot: the jacks light up left to right, then KAYODE
 * types itself in. Pure CSS, shown only while <html> has the `boot` class
 * (see BOOT_SCRIPT), so it costs no JavaScript and never blocks the hero.
 * Sits above the phone lock screen (z-50), so on phones it plays first and
 * fades to reveal it. Decorative: the hero is already in the page underneath.
 */
export function BootScreen() {
  const letters = [...boot.name]
  return (
    <div
      aria-hidden="true"
      className="boot-screen fixed inset-0 z-55 flex-col items-center justify-center gap-8 bg-ink text-paper"
    >
      <ol className="flex gap-2.5 md:gap-3.5">
        {chapters.map((c, i) => (
          <li
            key={c.slug}
            className="boot-jack size-3.5 rounded-full border-2 border-rule md:size-4.5"
            style={{ '--i': i } as CSSProperties}
          />
        ))}
      </ol>
      <p className="flex items-baseline font-display text-[clamp(3rem,12vw,7rem)] leading-none tracking-[-0.03em]">
        {letters.map((letter, i) => (
          <span key={i} className="boot-letter" style={{ '--i': i } as CSSProperties}>
            {letter}
          </span>
        ))}
        <span className="boot-caret ml-1 text-lime">▍</span>
      </p>
      <p className="boot-hint label text-muted-dark">{boot.hint}</p>
    </div>
  )
}
