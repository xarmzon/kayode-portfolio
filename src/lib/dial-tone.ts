/*
 * The dial-tone chirp: the North American dial tone (350 Hz + 440 Hz) for a
 * short burst, made with Web Audio so there is no sound file to download.
 * Off by default; the visitor turns it on, and the choice is remembered.
 */

const KEY = 'kayode:dial-tone'

export function dialToneEnabled() {
  try {
    return window.localStorage.getItem(KEY) === 'on'
  } catch {
    return false
  }
}

export function setDialTone(on: boolean) {
  try {
    window.localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    // Storage unavailable: the toggle still works for this page.
  }
}

let context: AudioContext | null = null

/** Plays the chirp. Browsers only allow it during a tap or key press. */
export function playDialTone(seconds = 0.45) {
  try {
    context ??= new AudioContext()
    const ctx = context
    const gain = ctx.createGain()
    const now = ctx.currentTime
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02)
    gain.gain.setValueAtTime(0.08, now + seconds - 0.08)
    gain.gain.linearRampToValueAtTime(0, now + seconds)
    gain.connect(ctx.destination)
    for (const frequency of [350, 440]) {
      const tone = ctx.createOscillator()
      tone.frequency.value = frequency
      tone.connect(gain)
      tone.start(now)
      tone.stop(now + seconds)
    }
  } catch {
    // No Web Audio: stay silent.
  }
}
