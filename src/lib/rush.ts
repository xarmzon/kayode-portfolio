/*
 * Switchboard Rush: a 30-second game. Calls flash in, each needing a tool;
 * patch it to a line (job) that used that tool before it drops. The rules
 * live here as plain functions so they can be tested; the screen is in
 * components/rush.
 */

export const RUSH_LINES = ['YALO', 'Penaid', 'Cousant'] as const
export type RushLine = (typeof RUSH_LINES)[number]

export type RushCall = { tool: string; label: string; lines: RushLine[] }

/** How long a game lasts. */
export const GAME_MS = 30_000
/** How long the first call rings before it drops, and the last. */
export const FIRST_CALL_MS = 4_000
export const LAST_CALL_MS = 2_400
/** The streak multiplier stops growing here. */
export const MAX_MULTIPLIER = 5

/** localStorage key for the visitor's best score. */
export const BEST_KEY = 'kayode:rush-best'

/**
 * The calls: every tool used at one or two of the three lines. Tools used at
 * all three would be free points, and other jobs are not on this board.
 * Zoho apps get their family name ("Zoho Desk").
 */
export function rushDeck(toolJobs: Record<string, string[]>, zohoApps: readonly string[]) {
  const deck: RushCall[] = []
  for (const [tool, jobs] of Object.entries(toolJobs)) {
    const lines = RUSH_LINES.filter((l) => jobs.includes(l))
    if (lines.length === 0 || lines.length === RUSH_LINES.length) continue
    deck.push({ tool, label: zohoApps.includes(tool) ? `Zoho ${tool}` : tool, lines })
  }
  return deck
}

/** A shuffled copy (Fisher–Yates). */
export function shuffle<T>(items: readonly T[], rand = Math.random) {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Calls ring for less time as the game goes on. */
export function callWindowMs(elapsedMs: number) {
  const t = Math.min(1, Math.max(0, elapsedMs / GAME_MS))
  return Math.round(FIRST_CALL_MS + (LAST_CALL_MS - FIRST_CALL_MS) * t)
}

/** The multiplier for a patch that makes a streak of this many. */
export function multiplier(streak: number) {
  return Math.min(MAX_MULTIPLIER, Math.max(1, streak))
}

/** Points for a right patch: 100, plus up to 50 for speed, times the streak. */
export function patchPoints(streak: number, timeLeft: number) {
  const speed = Math.min(1, Math.max(0, timeLeft))
  return Math.round((100 + 50 * speed) * multiplier(streak))
}

export type RushResult = { kind: 'right' | 'wrong' | 'drop'; line?: RushLine; points?: number }

export type RushState = {
  phase: 'ready' | 'playing' | 'over'
  deck: RushCall[]
  index: number
  startedAt: number
  callStart: number
  callMs: number
  score: number
  streak: number
  bestStreak: number
  patched: number
  missed: number
  /** The last thing that happened, for the flash on the board. */
  last: RushResult | null
}

export type RushAction =
  | { type: 'start'; now: number; deck: RushCall[] }
  | { type: 'tick'; now: number }
  | { type: 'patch'; now: number; line: RushLine }

export const rushReady: RushState = {
  phase: 'ready',
  deck: [],
  index: 0,
  startedAt: 0,
  callStart: 0,
  callMs: FIRST_CALL_MS,
  score: 0,
  streak: 0,
  bestStreak: 0,
  patched: 0,
  missed: 0,
  last: null,
}

/** The call ringing now. */
export function currentCall(state: RushState) {
  return state.deck.length ? state.deck[state.index % state.deck.length] : undefined
}

/** Seconds left in the game. */
export function secondsLeft(state: RushState, now: number) {
  if (state.phase !== 'playing') return state.phase === 'ready' ? GAME_MS / 1000 : 0
  return Math.max(0, Math.ceil((state.startedAt + GAME_MS - now) / 1000))
}

function nextCall(state: RushState, now: number, last: RushResult): RushState {
  return {
    ...state,
    index: state.index + 1,
    callStart: now,
    callMs: callWindowMs(now - state.startedAt),
    last,
  }
}

export function rushReducer(state: RushState, action: RushAction): RushState {
  switch (action.type) {
    case 'start':
      return {
        ...rushReady,
        phase: 'playing',
        deck: action.deck,
        startedAt: action.now,
        callStart: action.now,
        callMs: callWindowMs(0),
      }
    case 'tick': {
      if (state.phase !== 'playing') return state
      if (action.now >= state.startedAt + GAME_MS) return { ...state, phase: 'over' }
      if (action.now - state.callStart < state.callMs) return state
      return nextCall({ ...state, streak: 0, missed: state.missed + 1 }, action.now, {
        kind: 'drop',
      })
    }
    case 'patch': {
      const call = currentCall(state)
      if (state.phase !== 'playing' || !call) return state
      if (!call.lines.includes(action.line)) {
        return nextCall({ ...state, streak: 0, missed: state.missed + 1 }, action.now, {
          kind: 'wrong',
          line: action.line,
        })
      }
      const streak = state.streak + 1
      const left = 1 - (action.now - state.callStart) / state.callMs
      const points = patchPoints(streak, left)
      return nextCall(
        {
          ...state,
          score: state.score + points,
          streak,
          bestStreak: Math.max(state.bestStreak, streak),
          patched: state.patched + 1,
        },
        action.now,
        { kind: 'right', line: action.line, points },
      )
    }
  }
}

export function readBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

/** Saves the score if it beats the best, and returns the best. */
export function saveBest(score: number) {
  const best = Math.max(readBest(), score)
  try {
    window.localStorage.setItem(BEST_KEY, String(best))
  } catch {
    // No storage: the best lasts for this game only.
  }
  return best
}
