import type { ReactNode } from 'react'
import { VIEW_H, VIEW_W } from './shapes'

export type SceneLayers = {
  /** Background colour behind everything. */
  sky: string
  /** Stars, moon, sun: the furthest layer back. */
  backdrop?: ReactNode
  /** Distant shapes. */
  far?: ReactNode
  /** Ground, foreground and the chapter's interactive props. */
  near?: ReactNode
}

// Full width at the canvas's 360:150 proportions, bottom-anchored. Phones keep
// a minimum height and crop the sides.
const layerClass = 'absolute inset-x-0 bottom-0 aspect-[360/150] min-h-[42vh] w-full'

/**
 * Stacks a scene's layers. Each layer is its own SVG in the same 360 × 150
 * grid, anchored to the bottom of the viewport and cropped to fill its width,
 * so 2c part B can move the layers at different speeds for parallax.
 */
export function SceneFrame({ sky, backdrop, far, near }: SceneLayers) {
  const viewBox = `0 0 ${VIEW_W} ${VIEW_H}`
  return (
    <div className="absolute inset-0" style={{ backgroundColor: sky }}>
      {backdrop && (
        <svg
          viewBox={viewBox}
          preserveAspectRatio="xMidYMax slice"
          className={layerClass}
          data-depth="backdrop"
        >
          {backdrop}
        </svg>
      )}
      {far && (
        <svg
          viewBox={viewBox}
          preserveAspectRatio="xMidYMax slice"
          className={layerClass}
          data-depth="far"
        >
          {far}
        </svg>
      )}
      {near && (
        <svg
          viewBox={viewBox}
          preserveAspectRatio="xMidYMax slice"
          className={layerClass}
          data-depth="near"
        >
          {near}
        </svg>
      )}
    </div>
  )
}
