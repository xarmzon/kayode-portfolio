/**
 * Runs in <head>: marks <html> with `motion` when the visitor allows motion.
 * CSS uses it to start animated states (a line window at DIALING…) before
 * the first paint, so nothing flashes. Without JavaScript or with reduced
 * motion the class is missing and everything shows in its finished state.
 */
export const MOTION_SCRIPT = `(function(){try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')}catch(e){}})()`

/** Whether the head script found motion allowed. False while prerendering. */
export function motionAllowed() {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('motion')
}
