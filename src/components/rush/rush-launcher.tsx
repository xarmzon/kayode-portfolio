import { Suspense, lazy, useState } from 'react'
import { rush } from '@/content'
import { motionAllowed } from '@/lib/motion-flag'

const SwitchboardRush = lazy(() =>
  import('./switchboard-rush').then((m) => ({ default: m.SwitchboardRush })),
)

/**
 * The "Play Switchboard Rush" button. The game loads only when opened, and
 * is not offered at all with reduced motion (the button is motion-only).
 */
export function RushLauncher() {
  const [open, setOpen] = useState(false)
  return (
    <div className="motion-only mt-6">
      <button
        type="button"
        onClick={() => motionAllowed() && setOpen(true)}
        className="inline-flex min-h-11 items-center gap-2 rounded-pill border-2 border-lime px-5 font-bold text-lime hover:bg-lime hover:text-ink"
      >
        <span aria-hidden="true" className="size-3 rounded-full border-[3px] border-current" />
        {rush.play}
      </button>
      {open && (
        <Suspense fallback={null}>
          <SwitchboardRush onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </div>
  )
}
