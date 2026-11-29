import { createFileRoute } from '@tanstack/react-router'
import { careerCalendar } from '@/content'
import { CareerCalendar } from '@/components/calendar/career-calendar'
import { WorldBackdrop } from '@/components/world/world-backdrop'
import { seo } from '@/lib/seo'

export const Route = createFileRoute('/calendar')({
  head: () =>
    seo({
      title: careerCalendar.title,
      description: 'Every role from 2017 to today on one timeline.',
      path: '/calendar',
    }),
  component: CalendarPage,
})

function CalendarPage() {
  return (
    <main id="content" className="mx-auto max-w-7xl gutter py-12 md:py-20">
      <WorldBackdrop slug="rings" />
      <h1 className="sr-only">{careerCalendar.title}</h1>
      <CareerCalendar />
    </main>
  )
}
