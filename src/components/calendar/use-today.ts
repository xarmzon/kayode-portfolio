import { useSyncExternalStore } from 'react'

let today: Date | null = null
const noop = () => () => {}

/**
 * Today's date in the browser, or null while prerendering. Pages are built
 * ahead of time, so anything that depends on today waits for the browser.
 */
export function useToday() {
  return useSyncExternalStore(
    noop,
    () => (today ??= new Date()),
    () => null,
  )
}
