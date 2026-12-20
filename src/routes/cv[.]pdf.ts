import { createFileRoute } from '@tanstack/react-router'
import { CV_FILE_NAME } from '@/lib/cv-download'

/**
 * The CV is a PDF in Google Drive. It must stay shared with "anyone with the
 * link". To change the CV, upload a new version of that file in Drive, or put
 * the new file's id here.
 */
const DRIVE_ID = '1AA-niyOkaiQkrX7zYA3lor_iOtV492ef'
const DRIVE_URL = `https://drive.usercontent.google.com/download?id=${DRIVE_ID}&export=download`

/**
 * Passes the CV on from Drive. Drive does not let a page read the file itself,
 * and the page needs to read it to show how much has arrived. If Drive does not
 * give the Worker the file, the visitor is sent to Drive instead.
 */
async function sendCv({ request }: { request: Request }) {
  const toDrive = () =>
    new Response(null, {
      status: 302,
      headers: { location: DRIVE_URL, 'cache-control': 'no-store' },
    })
  let file: Response
  try {
    file = await fetch(DRIVE_URL, { method: request.method, signal: request.signal })
  } catch {
    return toDrive()
  }
  // A private or missing file comes back as a web page.
  if (!file.ok || file.headers.get('content-type')?.startsWith('text/html')) {
    await file.body?.cancel()
    return toDrive()
  }
  // `?view` opens the CV in the browser instead of saving it.
  const how = new URL(request.url).searchParams.has('view') ? 'inline' : 'attachment'
  const headers = new Headers({
    'content-type': 'application/pdf',
    'content-disposition': `${how}; filename="${CV_FILE_NAME}"`,
    'cache-control': 'public, max-age=300',
    'x-content-type-options': 'nosniff',
  })
  const size = file.headers.get('content-length')
  if (size) headers.set('content-length', size)
  return new Response(file.body, { headers })
}

export const Route = createFileRoute('/cv.pdf')({
  server: { handlers: { GET: sendCv, HEAD: sendCv } },
})
