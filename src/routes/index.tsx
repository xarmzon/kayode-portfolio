import { lazy, Suspense } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { getChapter, hero } from '@/content'
import { ChapterPage } from '@/components/chapter-page'
import { BootScreen } from '@/components/boot-screen'
import { seo } from '@/lib/seo'

// The phone lock screen's code loads on its own. Its HTML is prerendered, so
// phones still see it at first paint; the hero never waits for it.
const LockScreen = lazy(() =>
  import('@/components/phone/lock-screen').then((m) => ({ default: m.LockScreen })),
)

export const Route = createFileRoute('/')({
  head: () => seo({ title: 'Dial in', description: hero.heading, path: '/' }),
  component: () => (
    <>
      <Suspense fallback={null}>
        <LockScreen />
      </Suspense>
      <BootScreen />
      <ChapterPage chapter={getChapter('start')} />
    </>
  ),
})
