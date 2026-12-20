import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { callLog, chapterPath, chapterSlugs, chapters, getNeighbours, lines, site } from '@/content'
import * as schema from './schema'
import * as story from './story'

describe('content schema', () => {
  it.each([
    ['site', schema.siteSchema, site],
    ['chapters', z.array(schema.chapterSchema).length(chapterSlugs.length), chapters],
    ['hero', schema.heroSchema, story.hero],
    ['lines', z.array(schema.lineSchema), story.lines],
    ['fundron', schema.linkSchema, story.fundron],
    ['languages', z.array(schema.languageSchema), story.languages],
    ['tools', z.array(schema.toolSchema), story.tools],
    ['chipRows', z.array(schema.chipRowSchema), story.chipRows],
    ['callLog', z.array(schema.callLogEntrySchema), story.callLog],
    ['classroom', schema.classroomSchema, story.classroom],
    ['ring', schema.ringSchema, story.ring],
    ['statusBar', schema.statusBarSchema, story.statusBar],
    ['trailMap', schema.trailMapSchema, story.trailMap],
    ['lineWindow', schema.lineWindowSchema, story.lineWindow],
    ['now', schema.nowSchema, story.now],
    ['careerCalendar', schema.careerCalendarSchema, story.careerCalendar],
    ['phone', schema.phoneSchema, story.phone],
    ['quick', schema.quickSchema, story.quick],
    ['boot', schema.bootSchema, story.boot],
    ['patchPanel', schema.patchPanelSchema, story.patchPanel],
    ['scrollCable', schema.scrollCableSchema, story.scrollCable],
    ['river', schema.riverSchema, story.river],
    ['switchRoom', schema.switchRoomSchema, story.switchRoom],
    ['toolJobs', schema.toolJobsSchema, story.toolJobs],
    ['callLogCopy', schema.callLogCopySchema, story.callLogCopy],
    ['finale', schema.finaleSchema, story.finale],
    ['homeSeo', schema.homeSeoSchema, story.homeSeo],
    ['cvDownload', schema.cvDownloadSchema, story.cvDownload],
    ['incomingCall', schema.incomingCallSchema, story.incomingCall],
    ['rush', schema.rushSchema, story.rush],
    ['errorPages', schema.errorPagesSchema, story.errorPages],
  ] as const)('%s is valid', (_name, s, data) => {
    expect(() => s.parse(data)).not.toThrow()
  })
})

describe('content rules', () => {
  it('has eleven chapters, 00 to 10, in slug order', () => {
    expect(chapters.map((c) => c.slug)).toEqual([...chapterSlugs])
    expect(chapters.map((c) => c.number)).toEqual(
      Array.from({ length: 11 }, (_, i) => String(i).padStart(2, '0')),
    )
  })

  it('maps the start chapter to / and the rest to /trail/<slug>', () => {
    expect(chapterPath('start')).toBe('/')
    expect(chapterPath('penaid')).toBe('/trail/penaid')
  })

  it('keeps the call log newest first', () => {
    const years = callLog.map((e) => e.year)
    expect(years).toEqual([...years].sort((a, b) => b - a))
  })

  it('uses the exact job titles', () => {
    const roles = Object.fromEntries(lines.map((l) => [l.id, l.role]))
    expect(roles).toEqual({
      yalo: 'Full-Stack Lead Developer',
      penaid: 'Senior Developer',
      cousant: 'Consultant Software Developer',
    })
  })

  it('refers to the cooperative client only generically', () => {
    const copy = JSON.stringify({ ...story, site })
    expect(copy).toContain('a cooperative savings platform')
  })

  it('finds the next and previous chapters by slug', () => {
    expect(getNeighbours('yalo').prev?.slug).toBe('roots')
    expect(getNeighbours('yalo').next?.slug).toBe('penaid')
    expect(getNeighbours('start').prev).toBeUndefined()
    expect(getNeighbours('mountain').next).toBeUndefined()
  })

  it('marks the roles Kayode still holds as current', () => {
    expect(callLog.filter((e) => e.current).map((e) => `${e.where} ${e.role}`)).toEqual([
      'Cousant Limited Consultant Software Developer',
      'YALO Full-Stack Lead Developer',
      'Penaid Senior Developer',
      'Mayovest Website Developer',
    ])
  })

  it('shows end years only for the teaching roles that ended or paused', () => {
    const withEnd = callLog.filter((e) => e.end !== undefined)
    expect(withEnd.map((e) => `${e.where} ${e.year}–${e.end}`)).toEqual([
      'Mayovest 2022–2026',
      'University of Ilorin 2017–2021',
    ])
  })

  it('maps only real tools to real jobs on the toolkit', () => {
    const names = new Set([
      ...story.tools.map((t) => t.name),
      ...story.chipRows.flatMap((r) => r.chips),
    ])
    const jobs = new Set([...callLog.map((e) => e.where.replace(' Limited', '')), 'This portfolio'])
    for (const [tool, where] of Object.entries(story.toolJobs)) {
      expect(names, tool).toContain(tool)
      for (const job of where) expect(jobs, `${tool} → ${job}`).toContain(job)
    }
  })

  it('never puts React at YALO', () => {
    expect(story.toolJobs.React).not.toContain('YALO')
    expect(lines.find((l) => l.id === 'yalo')?.tags.join(' ')).not.toMatch(/react/i)
  })
})
