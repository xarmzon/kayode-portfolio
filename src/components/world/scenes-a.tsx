import { worldSky } from './palette'
import { SceneFrame } from './scene-frame'
import { CodeText, Pine, RoundTree, Stars } from './shapes'

/*
 * Worlds for chapters 00–05, redrawn from the design canvas thumbnails and
 * split into backdrop, far and near layers. Code hides in every scene.
 */

/** 00 · Dial in — night forest, fireflies blinking in binary. */
export function StartScene() {
  const fireflies: [number, number][] = [
    [170, 70],
    [190, 60],
    [210, 74],
    [230, 58],
    [250, 70],
  ]
  // K in ASCII: each firefly blinks one bit of 01001011 on its own beat.
  const bits = [0, 1, 0, 0, 1]
  return (
    <SceneFrame
      sky={worldSky.start}
      backdrop={
        <Stars
          points={[
            [24, 16],
            [70, 30],
            [130, 12],
            [196, 24],
            [262, 14],
            [318, 32],
            [346, 10],
          ]}
        />
      }
      far={
        <g fill="#0E2018">
          <Pine x={20} top={60} fill="#0E2018" />
          <Pine x={70} top={30} fill="#0E2018" />
          <Pine x={130} top={70} fill="#0E2018" />
          <Pine x={300} top={40} fill="#0E2018" />
          <Pine x={345} top={60} fill="#0E2018" />
        </g>
      }
      near={
        <>
          <Pine x={45} top={80} fill="#0A1A12" />
          <Pine x={100} top={55} fill="#0A1A12" />
          <Pine x={270} top={75} fill="#0A1A12" />
          <Pine x={325} top={85} fill="#0A1A12" />
          {fireflies.map(([cx, cy], i) => (
            <g
              key={cx}
              className="firefly"
              style={{ animationDelay: `${i * 0.4 + (bits[i] ?? 0) * 0.2}s` }}
            >
              <circle cx={cx} cy={cy} r="5" fill="var(--lime)" opacity="0.25" />
              <circle cx={cx} cy={cy} r="2" fill="var(--lime)" />
            </g>
          ))}
          <CodeText x={160} y={100} fill="var(--lime)" opacity={0.7}>
            01001011
          </CodeText>
        </>
      }
    />
  )
}

/** 01 · Operator on duty — the root exchange, roots as patch cables. */
export function RootsScene() {
  const roots = [
    { d: 'M180 118 C 150 130, 90 128, 60 140', jack: [60, 142], color: 'var(--signal)', w: 5 },
    { d: 'M180 118 C 200 134, 250 128, 290 140', jack: [290, 142], color: 'var(--lime)', w: 5 },
    { d: 'M180 118 C 182 130, 175 138, 180 146', jack: [180, 142], color: 'var(--paper)', w: 4 },
  ] as const
  return (
    <SceneFrame
      sky={worldSky.roots}
      far={
        <>
          <RoundTree x={180} crownY={50} radius={52} base={118} fill="#123023" />
          <CodeText x={120} y={40} fill="var(--lime)" size={14}>
            {'{ }'}
          </CodeText>
          <CodeText x={220} y={52} fill="var(--signal)" size={12}>
            {'</>'}
          </CodeText>
        </>
      }
      near={
        <>
          <rect x="0" y="118" width="360" height="32" fill="#0A1710" />
          {roots.map((root) => (
            <g key={root.d}>
              <path
                d={root.d}
                fill="none"
                stroke={root.color}
                strokeWidth={root.w}
                strokeLinecap="round"
              />
              <circle
                cx={root.jack[0]}
                cy={root.jack[1]}
                r="7"
                fill="#08100B"
                stroke={root.color}
                strokeWidth="3"
              />
            </g>
          ))}
        </>
      }
    />
  )
}

function House({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width="34" height="24" fill="#0A1E15" />
      <path d={`M${x - 4} ${y} L${x + 17} ${y - 14} L${x + 38} ${y} Z`} fill="#0A1E15" />
      <rect x={x + 13} y={y + 8} width="8" height="8" fill="var(--lime)" />
    </g>
  )
}

/** 02 · Line 01, YALO — homes in the treetops, wired together. */
export function YaloScene() {
  return (
    <SceneFrame
      sky={worldSky.yalo}
      backdrop={<circle cx="180" cy="26" r="10" fill="var(--paper)" opacity="0.85" />}
      far={
        <>
          <RoundTree x={80} crownY={57} radius={60} fill="#0C271C" />
          <RoundTree x={270} crownY={63} radius={56} fill="#0C271C" />
        </>
      }
      near={
        <>
          <House x={60} y={66} />
          <House x={100} y={92} />
          <House x={250} y={60} />
          <House x={284} y={88} />
          <path
            d="M96 92 C 150 120, 210 110, 252 84"
            fill="none"
            stroke="var(--signal)"
            strokeWidth="3"
            strokeDasharray="2 6"
            strokeLinecap="round"
          />
        </>
      }
    />
  )
}

/** 03 · Line 02, Penaid — old trees with young ones growing, and a tree of nodes. */
export function PenaidScene() {
  const nodes: [number, number][] = [
    [180, 26],
    [145, 52.6],
    [215, 52.6],
    [127.5, 79.2],
    [162.5, 79.2],
    [197.5, 79.2],
    [232.5, 79.2],
  ]
  const edges: [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
  ]
  return (
    <SceneFrame
      sky={worldSky.penaid}
      backdrop={
        <g stroke="var(--lime)" strokeWidth="2" fill="var(--lime)">
          {edges.map(([a, b]) => {
            const [x1, y1] = nodes[a] ?? [0, 0]
            const [x2, y2] = nodes[b] ?? [0, 0]
            return <path key={`${a}-${b}`} d={`M${x1} ${y1} L${x2} ${y2}`} />
          })}
          {nodes.map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.2" stroke="none" />
          ))}
        </g>
      }
      far={
        <>
          <RoundTree x={70} crownY={49} radius={56} base={130} fill="#0D2218" />
          <RoundTree x={290} crownY={56} radius={50} base={130} fill="#0D2218" />
          <CodeText x={132} y={104} fill="var(--paper)" opacity={0.7}>
            grow(seed)
          </CodeText>
        </>
      }
      near={
        <>
          <rect x="0" y="130" width="360" height="20" fill="#0D2218" />
          {[150, 180, 210, 240].map((x) => (
            <g key={x} fill="var(--signal)">
              <rect x={x} y="118" width="3" height="12" />
              <circle cx={x + 1.5} cy="116" r="5" />
            </g>
          ))}
        </>
      }
    />
  )
}

/** 04 · Send a packet — the data river carrying packets from users to the business. */
export function RiverScene() {
  const stones = [
    { x: 30, y: 92, label: 'USERS', color: 'var(--paper)', size: 9 },
    { x: 120, y: 100, label: '···', color: 'var(--paper)', size: 9 },
    { x: 210, y: 94, label: '···', color: 'var(--signal)', size: 9 },
    { x: 300, y: 98, label: 'BUSINESS', color: 'var(--paper)', size: 8 },
  ]
  return (
    <SceneFrame
      sky={worldSky.river}
      far={
        <>
          <Pine x={30} top={30} base={80} fill="#0E2A1E" />
          <Pine x={90} top={16} base={80} fill="#0E2A1E" />
          <Pine x={270} top={22} base={80} fill="#0E2A1E" />
          <Pine x={330} top={32} base={80} fill="#0E2A1E" />
        </>
      }
      near={
        <>
          <path d="M0 96 C 60 80, 120 116, 180 100 S 300 84, 360 100 V150 H0 Z" fill="#0F3A2A" />
          <path
            d="M0 112 C 70 100, 120 128, 190 114 S 300 104, 360 116"
            fill="none"
            stroke="var(--signal)"
            strokeWidth="2"
            opacity="0.6"
          />
          {stones.map((s) => (
            <g key={s.x}>
              <rect
                x={s.x}
                y={s.y}
                width="34"
                height="18"
                rx="9"
                fill="#08100B"
                stroke="var(--rule)"
                strokeWidth="2"
              />
              <CodeText
                x={s.x + 17}
                y={s.y + 12.5}
                fill={s.color}
                size={s.size}
                opacity={0.9}
                anchor="middle"
              >
                {s.label}
              </CodeText>
            </g>
          ))}
          {/* Packets: leaves riding the current. */}
          {[
            [80, 104],
            [170, 110],
            [262, 102],
          ].map(([x, y]) => (
            <path key={x} d={`M${x} ${y} q 6 -8 12 0 q -6 6 -12 0`} fill="var(--lime)" />
          ))}
        </>
      }
    />
  )
}

/** 05 · Line 03, Cousant — the garden: some work grown, more planted. */
export function GardenScene() {
  return (
    <SceneFrame
      sky={worldSky.garden}
      backdrop={
        <g stroke="#1E4536" strokeWidth="1">
          {[10, 30, 50, 70, 90, 110, 130, 150].map((y) => (
            <path key={y} d={`M0 ${y} H360`} />
          ))}
        </g>
      }
      far={
        <>
          <CodeText x={36} y={40} fill="var(--signal)" size={11} opacity={0.9}>
            admin ✓
          </CodeText>
          <CodeText x={206} y={40} fill="var(--lime)" size={11} opacity={0.75}>
            zoho ✓
          </CodeText>
        </>
      }
      near={
        <>
          <rect x="0" y="118" width="360" height="32" fill="#0B2018" />
          {[40, 80, 120, 160].map((x) => (
            <g key={x} fill="var(--signal)">
              <rect x={x} y="96" width="3" height="22" />
              <path
                d={`M${x + 1.5} 100 q -10 -4 -12 -14 q 10 2 12 14 q 2 -12 12 -14 q -2 10 -12 14`}
              />
            </g>
          ))}
          {[210, 250, 290, 330].map((cx) => (
            <circle
              key={cx}
              cx={cx}
              cy="114"
              r="5"
              fill="none"
              stroke="var(--lime)"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
          ))}
        </>
      }
    />
  )
}
