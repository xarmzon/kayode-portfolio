import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchCv } from './cv-download'

const bytes = (text: string) => new TextEncoder().encode(text)
const answer = (parts: string[], headers: Record<string, string> = {}, status = 200) =>
  vi.stubGlobal('fetch', () =>
    Promise.resolve(
      new Response(
        new ReadableStream({
          start(c) {
            for (const p of parts) c.enqueue(bytes(p))
            c.close()
          },
        }),
        { headers, status },
      ),
    ),
  )
const signal = new AbortController().signal
afterEach(() => vi.unstubAllGlobals())

describe('fetchCv', () => {
  it('reports real progress and returns the whole file', async () => {
    answer(['%PDF-', '12345'], { 'content-length': '10' })
    const progress: (number | null)[] = []
    const file = await fetchCv((p) => progress.push(p), signal)
    expect(progress).toEqual([0.5, 1])
    expect(file.size).toBe(10)
  })

  it('reports null when the size is unknown', async () => {
    answer(['%PDF-1'])
    const progress: (number | null)[] = []
    await fetchCv((p) => progress.push(p), signal)
    expect(progress).toEqual([null])
  })

  it('fails on an error or a web page in place of the PDF', async () => {
    answer(['no'], {}, 404)
    await expect(fetchCv(() => {}, signal)).rejects.toThrow('404')
    answer(['<html>Sign in'])
    await expect(fetchCv(() => {}, signal)).rejects.toThrow('not a PDF')
  })
})
