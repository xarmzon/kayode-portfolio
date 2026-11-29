import { describe, expect, it } from 'vitest'
import { searchWork } from './search'

describe('searchWork', () => {
  it('finds nothing for an empty query', () => {
    expect(searchWork('   ')).toEqual([])
  })

  it('finds Go and puts the language first', () => {
    const results = searchWork('Go')
    expect(results[0]?.title).toBe('Go')
    expect(results[0]?.target).toEqual({ kind: 'chapter', slug: 'field' })
  })

  it('finds roles by year and sends them to the calendar', () => {
    const results = searchWork('2019')
    expect(results.some((r) => r.title.startsWith('Full-Stack Web Developer'))).toBe(true)
    expect(results.every((r) => r.target.kind === 'calendar')).toBe(true)
  })

  it('finds Zoho across tools and roles', () => {
    const titles = searchWork('zoho', 20).map((r) => r.title)
    expect(titles).toEqual(expect.arrayContaining(['CRM Widgets', 'Desk']))
  })

  it('finds roles by their earlier titles', () => {
    expect(searchWork('software developer').map((r) => r.title)).toContain(
      'Senior Developer · Penaid',
    )
    expect(searchWork('frontend developer').map((r) => r.title)).toContain(
      'Full-Stack Lead Developer · YALO',
    )
  })

  it('needs every word to match, ignoring case and accents', () => {
    expect(searchWork('MAYOVEST plugins').map((r) => r.title)).toEqual([
      'Website Developer · Mayovest',
    ])
    expect(searchWork('mayovest nonsense')).toEqual([])
  })
})
