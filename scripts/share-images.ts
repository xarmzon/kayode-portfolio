/*
 * Draws each route's share image into public/share: the route's own title
 * and description over its chapter's world. Run `npm run share-images` after
 * changing a title, summary or scene. Needs Google Chrome; set CHROME_PATH
 * if it is not in the usual place.
 */
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chapterSlugs } from '../src/content/slugs.ts'

const PORT = 4199
const DEBUG_PORT = 9344
const BASE = `http://localhost:${PORT}`
const CHROME =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

/** Each route, and the chapter whose world it is drawn over. */
const routes: [path: string, world: string][] = [
  ['/', 'start'],
  ['/map', 'field'],
  ['/calendar', 'rings'],
  ['/quick', 'river'],
  ['/cv', 'mountain'],
  ...chapterSlugs.map((slug): [string, string] => [`/trail/${slug}`, slug]),
]

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function waitFor(url: string) {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(url)).ok) return
    } catch {
      // Not up yet.
    }
    await sleep(100)
  }
  throw new Error(`${url} did not start`)
}

async function openTab() {
  const res = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/new?about:blank`, { method: 'PUT' })
  const { webSocketDebuggerUrl } = (await res.json()) as { webSocketDebuggerUrl: string }
  const ws = new WebSocket(webSocketDebuggerUrl)
  await new Promise((resolve) => ws.addEventListener('open', resolve))
  type Reply = { id?: number; result?: unknown; error?: { message: string } }
  const pending = new Map<number, (reply: Reply) => void>()
  ws.addEventListener('message', (e) => {
    const reply = JSON.parse(String(e.data)) as Reply
    if (reply.id) pending.get(reply.id)?.(reply)
  })
  let id = 0
  const send = <T>(method: string, params = {}) =>
    new Promise<T>((resolve, reject) => {
      pending.set(++id, (r) =>
        r.error ? reject(new Error(r.error.message)) : resolve(r.result as T),
      )
      ws.send(JSON.stringify({ id, method, params }))
    })
  return { send, close: () => ws.close() }
}

/** Runs in the page: keeps only the world and lays the card over it. */
function drawCard(title: string, description: string) {
  const world = document.querySelector('.world-backdrop')
  if (!world) throw new Error('This page has no world')
  document.body.replaceChildren(world)
  const [, number, name] = /^(?:(\d\d) )?(.*)$/.exec(title) ?? []
  const card = document.createElement('div')
  card.style.cssText =
    'position:fixed;left:64px;top:64px;width:820px;padding:44px 48px;border-radius:32px;background:var(--ink);color:var(--paper);border:3px solid var(--rule)'
  const line = (text: string, css: string, className = '') => {
    const p = document.createElement('p')
    p.textContent = text
    p.className = className
    p.style.cssText = css
    card.appendChild(p)
  }
  line(
    number ? `Kayode · Chapter ${number}` : 'Kayode',
    'font-size:22px;color:var(--lime)',
    'label',
  )
  line(name ?? title, 'font-size:76px;line-height:1.05;margin-top:16px', 'font-display')
  line(description, 'font-size:30px;line-height:1.35;margin-top:20px')
  document.body.appendChild(card)
  return document.fonts.ready.then(() => card.getBoundingClientRect().bottom)
}

async function draw(tab: Awaited<ReturnType<typeof openTab>>, path: string, world: string) {
  const html = await (await fetch(BASE + path)).text()
  const tag = (pattern: RegExp) =>
    (pattern.exec(html)?.[1] ?? '').replaceAll('&#x27;', "'").replaceAll('&amp;', '&')
  const title = tag(/<title>(.*?) · [^·<]*<\/title>/)
  const description = tag(/<meta name="description" content="([^"]*)"/)
  if (!title || !description) throw new Error(`${path} has no title or description`)

  await tab.send('Page.navigate', { url: `${BASE}/trail/${world}` })
  const run = (expression: string) =>
    tab.send<{ result: { value?: unknown }; exceptionDetails?: { text: string } }>(
      'Runtime.evaluate',
      { expression, awaitPromise: true, returnByValue: true },
    )
  for (let i = 0; ; i++) {
    const ready = await run(
      `location.pathname === '/trail/${world}' && document.readyState === 'complete'`,
    )
    if (ready.result.value === true) break
    if (i > 100) throw new Error(`${world} did not load`)
    await sleep(100)
  }
  const card = await run(
    `(${drawCard.toString()})(${JSON.stringify(title)}, ${JSON.stringify(description)})`,
  )
  if (card.exceptionDetails) throw new Error(`${path}: ${card.exceptionDetails.text}`)
  if (Number(card.result.value) > 610) throw new Error(`${path}: the text does not fit`)
  await sleep(150) // let the fonts paint
  const { data } = await tab.send<{ data: string }>('Page.captureScreenshot', { format: 'png' })
  const name = path.slice(1).replaceAll('/', '-') || 'home'
  writeFileSync(`public/share/${name}.png`, Buffer.from(data, 'base64'))
  console.log(`public/share/${name}.png  ${title}`)
}

mkdirSync('public/share', { recursive: true })
const profile = mkdtempSync(join(tmpdir(), 'share-images-'))
const preview = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'],
  { stdio: 'ignore' },
)
const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    'about:blank',
  ],
  { stdio: 'ignore' },
)
try {
  await Promise.all([waitFor(BASE), waitFor(`http://127.0.0.1:${DEBUG_PORT}/json/version`)])
  const queue = [...routes]
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      const tab = await openTab()
      await tab.send('Emulation.setDeviceMetricsOverride', {
        width: 1200,
        height: 630,
        deviceScaleFactor: 1,
        mobile: false,
      })
      // Everything in its finished state, so each run draws the same picture.
      await tab.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      })
      // The prerendered HTML is all we need; React would redraw over the card.
      await tab.send('Emulation.setScriptExecutionDisabled', { value: true })
      for (let next = queue.shift(); next; next = queue.shift()) await draw(tab, ...next)
      tab.close()
    }),
  )
} finally {
  preview.kill()
  const closed = new Promise((resolve) => chrome.once('exit', resolve))
  chrome.kill()
  await closed
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 })
}
