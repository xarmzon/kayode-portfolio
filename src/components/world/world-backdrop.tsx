import type { ComponentType } from 'react'
import type { ChapterSlug } from '@/content'
import { cn } from '@/lib/utils'
import { worldSky } from './palette'
import { SceneVariantContext } from './scene-frame'
import { PenaidScene, RiverScene, RootsScene, GardenScene, StartScene, YaloScene } from './scenes-a'
import { CampfireScene, FieldScene, RingsScene, MountainScene, VinesScene } from './scenes-b'

/** One world per chapter. */
const scenes: Record<ChapterSlug, ComponentType> = {
  start: StartScene,
  roots: RootsScene,
  yalo: YaloScene,
  penaid: PenaidScene,
  river: RiverScene,
  garden: GardenScene,
  field: FieldScene,
  vines: VinesScene,
  rings: RingsScene,
  campfire: CampfireScene,
  mountain: MountainScene,
}

/**
 * The chapter's world, fixed behind the page. Purely decorative. Its view
 * transition name lets the browser cross-fade one world into the next.
 */
export function WorldBackdrop({ slug }: { slug: ChapterSlug }) {
  const Scene = scenes[slug]
  return (
    <div
      aria-hidden="true"
      className="world-backdrop pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ backgroundColor: worldSky[slug] }}
    >
      <Scene />
    </div>
  )
}

/**
 * The chapter's world at full size, bottom-anchored, inside its own box.
 * Unlike WorldBackdrop it takes no part in page-to-page cross-fades.
 */
export function WorldScene({ slug, className }: { slug: ChapterSlug; className?: string }) {
  const Scene = scenes[slug]
  return (
    <div aria-hidden="true" className={cn('relative overflow-hidden', className)}>
      <Scene />
    </div>
  )
}

/** The chapter's world drawn small, filling its box. Purely decorative. */
export function WorldThumbnail({ slug, className }: { slug: ChapterSlug; className?: string }) {
  const Scene = scenes[slug]
  return (
    <div aria-hidden="true" className={cn('relative overflow-hidden', className)}>
      <SceneVariantContext value="thumbnail">
        <Scene />
      </SceneVariantContext>
    </div>
  )
}
