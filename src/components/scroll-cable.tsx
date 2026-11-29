import { scrollCable, type Chapter } from '@/content'
import { ChapterLink } from '@/components/chapter-link'

/**
 * One live cable down the page. It draws as you scroll the chapter and
 * clicks into the jack at the bottom, which lights up and leads to the next
 * chapter: a progress bar for the chapter. Native CSS scroll-driven
 * animation, so no JavaScript. Pages too short to scroll, browsers without
 * scroll timelines and reduced motion all show it already full.
 */
export function ScrollCable({ next }: { next?: Chapter }) {
  const jack = (
    <span className="scroll-cable-jack block size-4 rounded-full border-[3px] border-signal bg-ink shadow-[0_0_14px_var(--signal)] md:size-5" />
  )
  return (
    <div className="pointer-events-none fixed top-4 bottom-28 left-1.5 z-30 flex w-11 -translate-x-[calc(50%-0.125rem)] flex-col items-center md:top-24 md:bottom-10 md:left-6">
      <span
        aria-hidden="true"
        className="relative w-0.75 flex-1 overflow-hidden rounded-full bg-rule md:w-1.5"
      >
        <span className="scroll-cable-fill absolute inset-0 origin-top rounded-full bg-signal" />
      </span>
      {next ? (
        <ChapterLink
          slug={next.slug}
          className="pointer-events-auto -mt-1 flex size-11 items-center justify-center rounded-full"
        >
          {jack}
          <span className="sr-only">
            {scrollCable.next.replace('{chapter}', `${next.number} ${next.title}`)}
          </span>
        </ChapterLink>
      ) : (
        <span className="-mt-1 flex size-11 items-center justify-center" title={scrollCable.end}>
          {jack}
          <span className="sr-only">{scrollCable.end}</span>
        </span>
      )}
    </div>
  )
}
