/** sessionStorage key set once the operator boot has played this session. */
export const BOOTED_KEY = 'kayode:booted'

/** How long the boot can stay up, in ms, before it clears itself (CSS ends it sooner). */
export const BOOT_MAX_MS = 1400

/**
 * Runs in <head> after the lock screen script. On the first visit to / in a
 * session, with motion allowed, it adds `boot` to <html>; CSS plays the
 * sequence and fades it out. Any key or tap skips it. When the phone lock
 * screen is showing, it waits: the lock screen calls `window.kayodeBoot()` on
 * unlock so the two play one after the other. Without JavaScript it never runs.
 */
export const BOOT_SCRIPT = `(function(){try{var d=document.documentElement;if(location.pathname!=='/'||sessionStorage.getItem('${BOOTED_KEY}')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var start=function(){window.kayodeBoot=undefined;sessionStorage.setItem('${BOOTED_KEY}','1');d.classList.add('boot');var stop=function(){d.classList.remove('boot');removeEventListener('keydown',stop,true);removeEventListener('pointerdown',stop,true)};addEventListener('keydown',stop,true);addEventListener('pointerdown',stop,true);setTimeout(stop,${BOOT_MAX_MS})};if(d.classList.contains('show-lock'))window.kayodeBoot=start;else start()}catch(e){}})()`

declare global {
  interface Window {
    /** Set by BOOT_SCRIPT while the lock screen holds the boot back. */
    kayodeBoot?: () => void
  }
}
