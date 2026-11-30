/** sessionStorage key set once the visitor has unlocked. */
export const UNLOCKED_KEY = 'kayode:unlocked'

/**
 * Runs in <head> before the first paint: shows the lock screen on phones on
 * the first visit to / in a session. Without JavaScript it never runs, so
 * the page is simply readable.
 */
export const LOCK_SCREEN_SCRIPT = `(function(){try{if(location.pathname==='/'&&matchMedia('(max-width: 47.99rem)').matches&&!sessionStorage.getItem('${UNLOCKED_KEY}'))document.documentElement.classList.add('show-lock')}catch(e){}})()`
