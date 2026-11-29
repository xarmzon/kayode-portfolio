import { createFileRoute } from '@tanstack/react-router'
import { getChapter, hero } from '@/content'
import { ChapterPage } from '@/components/chapter-page'
import { LockScreen } from '@/components/phone/lock-screen'
import { BootScreen } from '@/components/boot-screen'
import { seo } from '@/lib/seo'

export const Route = createFileRoute('/')({
  head: () => seo({ title: 'Dial in', description: hero.heading, path: '/' }),
  component: () => (
    <>
      <LockScreen />
      <BootScreen />
      <ChapterPage chapter={getChapter('start')} />
    </>
  ),
})
