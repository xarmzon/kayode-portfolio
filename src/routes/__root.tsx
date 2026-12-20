import type { ReactNode } from 'react'
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { site } from '@/content'
import { SiteNav } from '@/components/site-nav'
import { CallStatusBar } from '@/components/call-status-bar'
import { NotFoundPage } from '@/components/error-pages'
import { IncomingCall } from '@/components/incoming-call'
import { CvDownload } from '@/components/cv-download'
import { PlugCursor } from '@/components/plug-cursor'
import { LOCK_SCREEN_SCRIPT } from '@/lib/lock'
import { BOOT_SCRIPT } from '@/lib/boot'
import { MOTION_SCRIPT } from '@/lib/motion-flag'
import sansFont from '@fontsource-variable/geologica/files/geologica-latin-wght-normal.woff2?url'
import monoFont from '@fontsource-variable/martian-mono/files/martian-mono-latin-wght-normal.woff2?url'
import displayFont from '@fontsource/tilt-warp/files/tilt-warp-latin-400-normal.woff2?url'
import appCss from '../styles.css?url'

/** Every page uses these three, so they start loading before the styles are read. */
const fonts = [displayFont, sansFont, monoFont]

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#0E1712' },
      { title: `${site.shortName} · ${site.role}` },
      { name: 'description', content: site.description },
    ],
    links: [
      ...fonts.map((href) => ({
        rel: 'preload',
        href,
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous' as const,
      })),
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    // The lock screen script may add a class to <html> before React loads.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOCK_SCREEN_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-pill focus:bg-lime focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <CallStatusBar />
        {/* Room for the status bar: top on desktop, floating pill at the bottom on phones. */}
        <div className="pb-24 md:pt-20 md:pb-0">
          <SiteNav />
          {children}
        </div>
        <IncomingCall />
        <PlugCursor />
        <CvDownload />
        <Scripts />
      </body>
    </html>
  )
}
