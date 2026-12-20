import { createFileRoute } from '@tanstack/react-router'
import { callLog, quick, site } from '@/content'
import { ChapterLink } from '@/components/chapter-link'
import { NowBadge } from '@/components/now-badge'
import { OsWindow } from '@/components/os-window'
import { seo } from '@/lib/seo'
import { promotionLabel } from '@/components/calendar/timeline'
import photoLarge from '@/assets/kayode-1080.webp'
import photoSmall from '@/assets/kayode-560.webp'

export const Route = createFileRoute('/quick')({
  head: () =>
    seo({
      title: quick.kicker,
      description: `${site.name}: ${site.role}, ${site.location}. ${site.availability}. Roles, stack and CV in one screen.`,
      path: '/quick',
    }),
  component: Quick,
})

const company = (where: string) => where.replace(' Limited', '')

/**
 * For recruiters: everything that matters on one screen, no trail and no
 * toys. On a phone, the facts and the CV link sit above the fold.
 */
function Quick() {
  const current = callLog.filter((e) => e.current)
  const rows = [
    {
      label: quick.rows.now,
      value: (
        <ul>
          {current.map((e) => (
            <li key={`${e.where}-${e.role}`}>
              <span className="font-semibold text-paper">{company(e.where)}</span> · {e.role}
            </li>
          ))}
        </ul>
      ),
    },
    { label: quick.rows.stack, value: quick.stack.join(' · ') },
    { label: quick.rows.where, value: `${site.location} · ${site.timezone}` },
    { label: quick.rows.status, value: site.availability, strong: true },
  ]

  return (
    <main id="content" className="mx-auto max-w-5xl gutter py-6 md:pb-14">
      <OsWindow title={quick.kicker} route="/quick">
        <div className="grid gap-6 p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-8 md:p-8">
          <div>
            <p className="label text-lime">{quick.heading}</p>
            <h1 className="mt-2 font-display text-[clamp(1.875rem,4vw,2.75rem)] leading-[1.05]">
              {site.name}
            </h1>
            <p className="mt-1 text-muted-dark">{site.role}</p>

            <dl className="mt-4">
              {rows.map((r) => (
                <div
                  key={r.label}
                  className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 border-b-[1.5px] border-dashed border-rule py-2"
                >
                  <dt className="pt-0.5 label text-lime">{r.label}</dt>
                  <dd className={r.strong ? 'font-semibold text-paper' : 'text-[#CFD9D1]'}>
                    {r.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={site.cvPath}
                className="inline-flex min-h-11 items-center rounded-pill bg-lime px-5 font-bold text-ink hover:brightness-95"
              >
                {quick.actions.cv}
              </a>
              <a
                href={`mailto:${site.email}`}
                className="inline-flex min-h-11 items-center rounded-pill bg-signal px-5 font-bold text-ink hover:brightness-95"
              >
                {quick.actions.ring}
              </a>
              <ChapterLink
                slug="start"
                className="inline-flex min-h-11 items-center rounded-pill border-2 border-paper px-5 font-bold hover:bg-panel"
              >
                {quick.actions.walk} <span aria-hidden="true">&nbsp;→</span>
              </ChapterLink>
            </div>
          </div>

          <section aria-labelledby="all-roles">
            {/* On phones this comes after the facts and the CV link, so they stay above the fold. */}
            <img
              src={photoLarge}
              srcSet={`${photoSmall} 560w, ${photoLarge} 1080w`}
              sizes="(width < 48rem) calc(100vw - 4.5rem), 29rem"
              width={1080}
              height={667}
              loading="lazy"
              alt={quick.photo}
              className="mb-5 h-auto w-full rounded-2xl"
            />
            <h2 id="all-roles" className="label text-muted-dark">
              {quick.allRoles}
            </h2>
            <ul className="mt-2 space-y-2">
              {callLog.map((e) => (
                <li
                  key={`${e.year}-${e.where}-${e.role}`}
                  className="rounded-2xl border-[1.5px] border-rule bg-panel px-3.5 py-3"
                >
                  <p className="flex items-center justify-between gap-2 font-mono text-[0.625rem] font-semibold text-muted-dark">
                    <span>{e.end ? `${e.year}–${e.end}` : e.year}</span>
                    {e.current && <NowBadge />}
                  </p>
                  <p className="mt-0.5 font-bold">
                    {company(e.where)} · {e.role}
                  </p>
                  {e.promotedFrom && <p className="label text-lime">{promotionLabel(e)}</p>}
                  <p className="mt-0.5 text-sm text-[#CFD9D1]">{e.line}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </OsWindow>
    </main>
  )
}
