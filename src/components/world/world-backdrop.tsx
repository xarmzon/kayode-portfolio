import type { ComponentType } from 'react'
import type { ChapterSlug } from '@/content'
import { worldSky } from './palette'
import {
  PenaidScene,
  RiverScene,
  RootsScene,
  SeedbedScene,
  StartScene,
  YaloScene,
} from './scenes-a'
import { ClearingScene, MeadowScene, RingsScene, SummitScene, VinesScene } from './scenes-b'

/** One world per chapter. */
const scenes: Record<ChapterSlug, ComponentType> = {
  start: StartScene,
  roots: RootsScene,
  yalo: YaloScene,
  penaid: PenaidScene,
  river: RiverScene,
  seedbed: SeedbedScene,
  meadow: MeadowScene,
  vines: VinesScene,
  rings: RingsScene,
  clearing: ClearingScene,
  summit: SummitScene,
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
