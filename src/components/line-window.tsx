import { chapterPath, fundron, getChapter, lineWindow, type Line } from '@/content'
import { OsWindow, type WindowTone } from '@/components/os-window'
import { WorldThumbnail } from '@/components/world/world-backdrop'

/** Window colour per line, from the design canvas. */
const tone: Record<Line['id'], WindowTone> = {
  yalo: 'lime',
  penaid: 'white',
  cousant: 'paper',
}

/**
 * One line on the switchboard (02 YALO, 03 Penaid, 05 Cousant): the world in a
 * thumbnail stamped LIVE, and the role beside it.
 */
export function LineWindow({ line }: { line: Line }) {
  const chapter = getChapter(line.chapter)
  const [before, after] = line.body.split('{fundron}')
  const action =
    line.action ??
    (line.site
      ? { label: `${lineWindow.visit} ${new URL(line.site).host}`, href: line.site }
      : undefined)

  return (
    <OsWindow
      title={`${line.company} — ${line.line}`}
      route={chapterPath(line.chapter)}
      tone={tone[line.id]}
    >
      <div className="grid gap-4 p-3.5 md:grid-cols-[minmax(15rem,0.9fr)_minmax(0,2fr)] md:gap-6">
        {/* A 4:3 crop keeps about half of the 360×150 scene in view; taller boxes lose the props. */}
        <div className="relative aspect-[16/10] self-start overflow-hidden rounded-[1.125rem] md:aspect-[4/3]">
          <WorldThumbnail slug={line.chapter} className="absolute inset-0" />
          <span className="absolute top-3.5 left-3.5 rounded-pill bg-[rgba(8,16,11,0.8)] px-2.5 py-1 label text-paper">
            {chapter.world}
          </span>
          <span
            aria-hidden="true"
            className="absolute right-4 bottom-4 -rotate-10 rounded-[10px] border-[3px] border-lime bg-[rgba(8,16,11,0.55)] px-2.5 py-1.5 label text-[0.8125rem] tracking-[0.12em] text-lime"
          >
            ● {lineWindow.live}
          </span>
        </div>

        <div className="flex min-w-0 flex-col gap-4 px-2 pt-2 pb-4 md:py-7 md:pr-8 md:pl-2">
          <p className="flex flex-wrap items-center gap-2.5 label text-xs">
            <span className="inline-flex items-center gap-2 rounded-pill bg-ink px-3 py-1.5 text-lime">
              <span aria-hidden="true" className="size-[7px] rounded-full bg-signal" />
              {lineWindow.live} · {lineWindow.since} {line.since}
            </span>
            <span className="text-muted-ink">{line.role}</span>
          </p>
          {line.kicker && <p className="label text-xs text-ink">{line.kicker}</p>}
          <h1 className="font-display text-[clamp(1.625rem,2.6vw,2.375rem)] leading-[1.06] tracking-[-0.02em]">
            {line.heading}
          </h1>
          <p className="text-[#36423A] md:text-[1.0625rem]">
            {before}
            {after !== undefined && (
              <>
                <a href={fundron.href} className="underline underline-offset-[3px]">
                  {fundron.label}
                </a>
                {after}
              </>
            )}
          </p>
          {line.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {line.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-pill border-2 border-ink px-3 py-1.5 font-mono text-[0.8125rem] font-semibold"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}
          {action && (
            <a
              href={action.href}
              className="mt-1 inline-flex min-h-[3.125rem] items-center self-start rounded-pill border-2 border-ink bg-ink px-5 font-bold text-paper hover:bg-panel"
            >
              {action.label}
              <span aria-hidden="true" className="ml-2">
                ↗
              </span>
            </a>
          )}
        </div>
      </div>
    </OsWindow>
  )
}
