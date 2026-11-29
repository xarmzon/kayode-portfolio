import { createContext, useContext, type ReactNode } from 'react'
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

/**
 * How a scene is drawn. `backdrop`: behind the page, bottom-anchored, with
 * parallax depths. `thumbnail`: filling a small box, such as a line window.
 */
export type SceneVariant = 'backdrop' | 'thumbnail'

export const SceneVariantContext = createContext<SceneVariant>('backdrop')

const layerClass: Record<SceneVariant, string> = {
  // Full width at the canvas's 360:150 proportions. Phones keep a minimum
  // height and crop the sides.
  backdrop: 'absolute inset-x-0 bottom-0 aspect-[360/150] min-h-[42vh] w-full',
  thumbnail: 'absolute inset-0 size-full',
}

/** Stacks a scene's layers: each its own SVG in the same 360 × 150 grid. */
export function SceneFrame({ sky, backdrop, far, near }: SceneLayers) {
  const variant = useContext(SceneVariantContext)
  const layers = [
    ['backdrop', backdrop],
    ['far', far],
    ['near', near],
  ] as const
  return (
    <div className="absolute inset-0" style={{ backgroundColor: sky }}>
      {layers.map(([depth, content]) =>
        content ? (
          <svg
            key={depth}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            preserveAspectRatio={variant === 'backdrop' ? 'xMidYMax slice' : 'xMidYMid slice'}
            className={layerClass[variant]}
            // Only the backdrop takes part in the scroll parallax.
            data-depth={variant === 'backdrop' ? depth : undefined}
          >
            {content}
          </svg>
        ) : null,
      )}
    </div>
  )
}
