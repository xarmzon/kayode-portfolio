import { useSyncExternalStore } from 'react'

/*
 * The visitor's own call log for chapter 10's finale: packets sent down the
 * river and languages plugged in during this call. Kept in sessionStorage,
 * like the call timer, so every new call starts a fresh log; localStorage
 * stays reserved for visited chapters and the resume point. Every access is
 * wrapped in try/catch; without storage the log simply lives in memory.
 */

const KEY = 'kayode:call-log'

export type CallLog = { packets: number; languages: readonly string[] }

const EMPTY: CallLog = { packets: 0, languages: [] }

let cache: CallLog | null = null
const listeners = new Set<() => void>()

function read(): CallLog {
  try {
    const parsed: unknown = JSON.parse(window.sessionStorage.getItem(KEY) ?? 'null')
    if (parsed && typeof parsed === 'object') {
      const p = parsed as Partial<CallLog>
      return {
        packets: typeof p.packets === 'number' && p.packets >= 0 ? Math.floor(p.packets) : 0,
        languages: Array.isArray(p.languages)
          ? p.languages.filter((l): l is string => typeof l === 'string')
          : [],
      }
    }
  } catch {
    // Unreadable or blocked: start empty.
  }
  return EMPTY
}

function getSnapshot() {
  cache ??= read()
  return cache
}

function save(next: CallLog) {
  cache = next
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Storage unavailable: keep the in-memory copy.
  }
  listeners.forEach((l) => l())
}

export function logPackets(count: number) {
  if (count > 0) save({ ...getSnapshot(), packets: getSnapshot().packets + count })
}

export function logLanguage(name: string) {
  const log = getSnapshot()
  if (!log.languages.includes(name)) save({ ...log, languages: [...log.languages, name] })
}

/** Clears this call's log, for Replay. */
export function clearCallLog() {
  save(EMPTY)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** This call's log. Null while prerendering, so nothing is shown before it is known. */
export function useCallLog() {
  return useSyncExternalStore<CallLog | null>(subscribe, getSnapshot, () => null)
}
