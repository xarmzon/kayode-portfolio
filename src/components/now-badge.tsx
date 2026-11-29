import { now } from '@/content'

/** A small "Now" pill for roles Kayode still holds. */
export function NowBadge() {
  return (
    <span className="ml-2 inline-flex items-center gap-1.5 rounded-pill bg-signal px-2 py-0.5 align-middle label text-ink">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-ink" />
      {now.label}
    </span>
  )
}
