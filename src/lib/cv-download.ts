import { site } from '@/content'

/** Give up when no data has arrived for this long. */
const STALLED_MS = 30_000

/** The name the visitor sees in their downloads. */
export const CV_FILE_NAME = `${site.cvFileName}.pdf`

/** True for bytes that really are a PDF: Drive can answer with a web page instead. */
export function isPdf(bytes: Uint8Array) {
  return String.fromCharCode(...bytes.subarray(0, 5)) === '%PDF-'
}

/**
 * Fetches the CV, reporting progress from 0 to 1 (null while the size is
 * unknown), and returns it. Throws when it fails, stalls or is not a PDF.
 */
export async function fetchCv(onProgress: (done: number | null) => void, signal: AbortSignal) {
  const stalled = new AbortController()
  let timer = setTimeout(() => stalled.abort(), STALLED_MS)
  try {
    const res = await fetch(site.cvPath, { signal: AbortSignal.any([signal, stalled.signal]) })
    if (!res.ok || !res.body) throw new Error(`The CV answered ${res.status}`)
    const total = Number(res.headers.get('content-length')) || 0
    const reader = res.body.getReader()
    const chunks: Uint8Array<ArrayBuffer>[] = []
    let received = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      clearTimeout(timer)
      timer = setTimeout(() => stalled.abort(), STALLED_MS)
      chunks.push(value)
      received += value.length
      onProgress(total ? Math.min(1, received / total) : null)
    }
    const file = new Uint8Array(received)
    let at = 0
    for (const chunk of chunks) {
      file.set(chunk, at)
      at += chunk.length
    }
    if (!isPdf(file)) throw new Error('The CV is not a PDF')
    return new Blob([file], { type: 'application/pdf' })
  } finally {
    clearTimeout(timer)
  }
}

/** Saves a file to the visitor's downloads. */
export function saveFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
