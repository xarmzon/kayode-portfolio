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

/** Scenes drawn so far. Chapters 06–10 arrive in 2c part B and show their sky until then. */
const scenes: Partial<Record<ChapterSlug, ComponentType>> = {
  start: StartScene,
  roots: RootsScene,
  yalo: YaloScene,
  penaid: PenaidScene,
  river: RiverScene,
  seedbed: SeedbedScene,
}

/** The chapter's world, fixed behind the page. Purely decorative. */
export function WorldBackdrop({ slug }: { slug: ChapterSlug }) {
  const Scene = scenes[slug]
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ backgroundColor: worldSky[slug] }}
    >
      {Scene && <Scene />}
    </div>
  )
}
