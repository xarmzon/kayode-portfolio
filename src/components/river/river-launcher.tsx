import { lazy, Suspense, useState } from 'react'
import { river as riverCopy } from '@/content'
import { RiverScene } from './river-scene'
import type { Orientation } from './geometry'

// The toy's code loads only when the visitor first presses Send.
const RiverToy = lazy(() => import('./river-toy'))

/**
 * Chapter 04: the river and a Send button. The river is drawn up front (and
 * without JavaScript); the toy itself loads on the first press, which also
 * sends the first packet. Phones get the river as a vertical pipeline.
 */
export function RiverLauncher() {
  // Chosen once, on the first press: across on wide screens, down on phones.
  const [open, setOpen] = useState<Orientation | null>(null)

  const placeholder = (
    <>
      <RiverScene orientation="across" className="hidden md:block" />
      <RiverScene orientation="down" className="mx-auto max-w-80 md:hidden" />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() =>
            setOpen(window.matchMedia('(min-width: 48rem)').matches ? 'across' : 'down')
          }
          className="inline-flex min-h-14 items-center gap-2 rounded-pill bg-signal px-6 text-lg font-bold text-ink hover:brightness-95 md:min-h-11 md:text-base"
        >
          {riverCopy.send} <span aria-hidden="true">▸</span>
        </button>
        <p className="label text-muted-dark">{riverCopy.note}</p>
      </div>
    </>
  )

  if (!open) return placeholder
  return (
    <Suspense fallback={placeholder}>
      <RiverToy
        orientation={open}
        sendOnMount
        sceneClassName={open === 'down' ? 'mx-auto max-w-80' : undefined}
      />
    </Suspense>
  )
}
