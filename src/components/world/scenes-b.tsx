import { worldSky } from './palette'
import { SceneFrame } from './scene-frame'
import { CodeText, Pine, Stars } from './shapes'

/*
 * Worlds for chapters 06–10, redrawn from the design canvas thumbnails and
 * split into backdrop, far and near layers. Code hides in every scene.
 */

/** 06 · The switch room — the language field, one flower per language. */
export function FieldScene() {
  const flowers = [
    { x: 54, y: 54, label: 'TS', color: 'var(--signal)' },
    { x: 138, y: 34, label: 'C#', color: 'var(--lime)' },
    { x: 222, y: 60, label: 'Go', color: 'var(--paper)' },
    { x: 306, y: 40, label: 'dlg', color: 'var(--signal)' },
  ]
  return (
    <SceneFrame
      sky={worldSky.field}
      near={
        <>
          <rect x="0" y="124" width="360" height="26" fill="#0D2419" />
          {flowers.map((f) => (
            <g key={f.label}>
              <rect x={f.x} y={f.y} width="3" height={124 - f.y} fill="#0D2419" />
              <circle cx={f.x + 1.5} cy={f.y} r="16" fill={f.color} />
              <CodeText
                x={f.x + 1.5}
                y={f.y + 4}
                fill="var(--ink)"
                size={11}
                opacity={0.9}
                anchor="middle"
              >
                {f.label}
              </CodeText>
            </g>
          ))}
        </>
      }
    />
  )
}

/** 07 · Patch cables — the vine wall, every vine a cable with a plug. */
export function VinesScene() {
  const colors = ['var(--signal)', 'var(--lime)', 'var(--paper)']
  const ends = [120, 136, 128]
  const leaves: [number, number][] = [
    [40, 50],
    [96, 70],
    [150, 46],
    [200, 80],
    [244, 56],
    [300, 74],
  ]
  return (
    <SceneFrame
      sky={worldSky.vines}
      far={
        <g fill="var(--signal)" opacity="0.8">
          {leaves.map(([x, y]) => (
            <path key={x} d={`M${x} ${y} q 8 -6 14 0 q -8 6 -14 0`} />
          ))}
        </g>
      }
      near={
        <>
          <rect x="0" y="8" width="360" height="10" fill="#0A1A12" />
          {[30, 80, 130, 180, 230, 280, 330].map((x, i) => {
            const color = colors[i % 3] ?? 'var(--signal)'
            const end = ends[i % 3] ?? 120
            return (
              <g key={x}>
                <path
                  d={`M${x} 18 C ${x - 14} 60, ${x + 18} 90, ${x + 4} ${end}`}
                  fill="none"
                  stroke={color}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle cx={x + 4} cy={end + 2} r="5" fill={color} />
              </g>
            )
          })}
        </>
      }
    />
  )
}

/** 08 · The call log — tree rings, one ring per year from 2017 to 2026. */
export function RingsScene() {
  // Ten rings: 2017 at the core, this year's ring outermost and lit.
  const inner = [8, 14, 20, 26, 32, 38, 44, 50, 56]
  return (
    <SceneFrame
      sky={worldSky.rings}
      far={<rect x="0" y="120" width="360" height="30" fill="#0F2018" />}
      near={
        <>
          {inner.map((r) => (
            <circle key={r} cx="180" cy="90" r={r} fill="none" stroke="#6B5B3E" strokeWidth="2" />
          ))}
          <circle cx="180" cy="90" r="5" fill="#6B5B3E" />
          <circle cx="180" cy="90" r="62" fill="none" stroke="var(--lime)" strokeWidth="3" />
          <path d="M246 36 L232 44" stroke="var(--lime)" strokeWidth="1.5" />
          <CodeText x={250} y={40} fill="var(--lime)" size={11} opacity={0.9}>
            2026
          </CodeText>
          <CodeText x={186} y={94} fill="var(--paper)" size={8}>
            2017
          </CodeText>
        </>
      }
    />
  )
}

/** 09 · The classroom — a campfire in the woods at sunset, code written in the stars. */
export function CampfireScene() {
  const constellation: [number, number][] = [
    [90, 24],
    [130, 40],
    [170, 22],
    [210, 44],
    [250, 28],
  ]
  return (
    <SceneFrame
      sky={worldSky.campfire}
      backdrop={
        <>
          <Stars points={constellation} />
          <path
            d={`M${constellation.map(([x, y]) => `${x} ${y}`).join(' L')}`}
            fill="none"
            stroke="var(--paper)"
            strokeWidth="1"
            opacity="0.5"
          />
          <CodeText x={96} y={62} fill="var(--paper)" size={9} opacity={0.6}>
            printf(&quot;hi&quot;);
          </CodeText>
        </>
      }
      far={
        <>
          <Pine x={20} top={60} fill="#0A1A12" />
          <Pine x={60} top={80} fill="#0A1A12" />
          <Pine x={310} top={64} fill="#0A1A12" />
          <Pine x={345} top={86} fill="#0A1A12" />
        </>
      }
      near={
        <>
          {/* Two log benches round a small fire. */}
          <rect x="110" y="128" width="50" height="10" rx="5" fill="#2B2218" />
          <rect x="200" y="128" width="50" height="10" rx="5" fill="#2B2218" />
          <path d="M180 136 q -8 -14 0 -28 q 8 14 0 28" fill="var(--lime)" />
          <path d="M180 136 q -4 -8 0 -16 q 4 8 0 16" fill="var(--signal)" />
        </>
      }
    />
  )
}

/** 10 · Ring the line — the mountain top at sunrise with a signal tower. */
export function MountainScene() {
  const ridge = 'M0 150 L70 86 L110 110 L170 54 L230 104 L280 80 L360 130'
  const peaks: [number, number][] = [
    [70, 86],
    [110, 110],
    [170, 54],
    [230, 104],
    [280, 80],
  ]
  return (
    <SceneFrame
      sky={worldSky.mountain}
      backdrop={<circle cx="250" cy="78" r="38" fill="var(--lime)" />}
      near={
        <>
          <path d={`${ridge} V150 Z`} fill="var(--ink)" />
          <path d="M170 54 L170 22" stroke="var(--ink)" strokeWidth="4" />
          <circle cx="170" cy="20" r="4" fill="var(--signal)" />
          <path
            d="M178 16 a8 8 0 0 1 0 10 M184 10 a16 16 0 0 1 0 22"
            fill="none"
            stroke="var(--signal)"
            strokeWidth="2.5"
          />
          <path d={ridge} fill="none" stroke="var(--signal)" strokeWidth="2" />
          {peaks.map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="3" fill="var(--signal)" />
          ))}
        </>
      }
    />
  )
}
