import { BOOTED_KEY } from '@/lib/boot'
import { clearCallLog } from '@/lib/call-log'
import { UNLOCKED_KEY } from '@/lib/lock'
import { clearVisited } from '@/lib/visited'

/** sessionStorage keys that make up one call: the timer, the intro flags. */
const CALL_KEYS = ['kayode:call-started', 'kayode:call-seen', BOOTED_KEY, UNLOCKED_KEY]

/**
 * Replay: forget this call (its log, the chapters visited, the timer, and
 * that the intro already played) and start again at chapter 00 with a full
 * page load, so the boot and lock screen play again.
 */
export function replayCall() {
  clearCallLog()
  clearVisited()
  for (const key of CALL_KEYS) {
    try {
      window.sessionStorage.removeItem(key)
    } catch {
      // Storage unavailable: nothing to clear.
    }
  }
  window.location.assign('/')
}
