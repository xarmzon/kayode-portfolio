import { z } from 'zod'

import { chapterSlugs } from './slugs'

/*
 * Zod schemas for every content file. Content modules import only the types,
 * so Zod never ships to the browser; content.test.ts validates the data.
 */

export const chapterSlugSchema = z.enum(chapterSlugs)

const year = z.number().int().min(2000).max(2100)
const url = z.url()

export const linkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
})
export type Link = z.infer<typeof linkSchema>

export const siteSchema = z.object({
  name: z.string(),
  shortName: z.string(),
  handle: z.string(),
  /** Where the site lives, without a trailing slash. Change it with the domain. */
  url: url.refine((u) => !u.endsWith('/')),
  role: z.string(),
  location: z.string(),
  /** Shown on /quick. */
  availability: z.string(),
  timezone: z.string(),
  email: z.email(),
  cvPath: z.string().startsWith('/'),
  /** The downloaded file's name, without .pdf. */
  cvFileName: z.string(),
  social: z.object({ github: url, linkedin: url }),
  description: z.string(),
})

export const chapterSchema = z.object({
  slug: chapterSlugSchema,
  number: z.string().regex(/^\d{2}$/),
  title: z.string(),
  /** The world drawn behind the chapter. */
  world: z.string(),
  /** The one thing the visitor does. */
  action: z.string(),
  /** One-line summary used for meta descriptions. */
  summary: z.string(),
  /** Place name on the trail map. */
  place: z.string(),
  /** Short note under the place name on the trail map. */
  mapNote: z.string(),
})
export type Chapter = z.infer<typeof chapterSchema>

export const heroSchema = z.object({
  kicker: z.string(),
  heading: z.string(),
  sub: z.string(),
  actions: z.object({ primary: z.string(), secondary: z.string() }),
})

export const lineSchema = z.object({
  id: z.enum(['yalo', 'penaid', 'cousant']),
  chapter: chapterSlugSchema,
  line: z.string(),
  company: z.string(),
  role: z.string(),
  since: year,
  site: url.optional(),
  kicker: z.string().optional(),
  heading: z.string(),
  /** Body copy. `{fundron}` marks where the Fundron link goes. */
  body: z.string(),
  tags: z.array(z.string()),
  action: linkSchema.optional(),
})
export type Line = z.infer<typeof lineSchema>

export const languageSchema = z.object({
  name: z.string(),
  usedAt: z.array(z.string()).min(1),
  uses: z.array(z.string()).min(1),
  /** One-line "ring the line" snippet in the language's own syntax. */
  snippet: z.string(),
})

export const toolSchema = z.object({ name: z.string(), use: z.string() })

export const chipRowSchema = z.object({
  label: z.string(),
  chips: z.array(z.string()).min(1),
})

export const callLogEntrySchema = z.object({
  year,
  where: z.string(),
  role: z.string(),
  line: z.string(),
  /** Still in this role today. */
  current: z.boolean().optional(),
  /** Which Career Calendar row the role sits on. */
  calendar: z.enum(['yalo', 'penaid', 'cousant', 'mayovest', 'teaching', 'builds']),
  /** Last year, for roles that ended or paused (University of Ilorin and Mayovest teaching). */
  end: year.optional(),
  /** The company's public site, linked from the calendar popover. */
  site: url.optional(),
  /** A shorter label, used only on short bars (under 1.5 years) on the Career Calendar timeline. */
  short: z.string().optional(),
  /** The title held before a promotion within this role, and the year of it. */
  promotedFrom: z.object({ role: z.string(), year }).optional(),
})

export const classroomSchema = z.object({
  heading: z.string(),
  items: z.array(z.object({ title: z.string(), body: z.string() })),
  foundationLabel: z.string(),
  foundation: z.string(),
  /** The board: "Hello, line" in each language taught, typed in order. */
  board: z.object({
    title: z.string(),
    replay: z.string(),
    lines: z.array(z.object({ language: z.string(), where: z.string(), code: z.string() })).min(1),
  }),
})

export const ringSchema = z.object({
  heading: z.string(),
  dial: z.object({
    hold: z.string(),
    release: z.string(),
    ringing: z.string(),
    hint: z.string(),
  }),
  actions: z.object({
    ring: z.string(),
    cv: z.string(),
    replay: z.string(),
  }),
})

export type Site = z.infer<typeof siteSchema>
export type Hero = z.infer<typeof heroSchema>
export type Language = z.infer<typeof languageSchema>
export type Tool = z.infer<typeof toolSchema>
export type ChipRow = z.infer<typeof chipRowSchema>
export type CallLogEntry = z.infer<typeof callLogEntrySchema>
export type Classroom = z.infer<typeof classroomSchema>
export type Ring = z.infer<typeof ringSchema>

export const statusBarSchema = z.object({
  live: z.string(),
  chapterLabel: z.string(),
  offTrail: z.string(),
  map: z.string(),
  skip: z.string(),
  skipShort: z.string(),
})
export type StatusBar = z.infer<typeof statusBarSchema>

export const trailMapSchema = z.object({
  kicker: z.string(),
  heading: z.string(),
  highlight: z.string(),
  sub: z.string(),
  youAreHere: z.string(),
  startHere: z.string(),
  resume: z.string(),
  legend: z.object({ visited: z.string(), here: z.string(), ahead: z.string() }),
})
export type TrailMap = z.infer<typeof trailMapSchema>

export const lineWindowSchema = z.object({
  live: z.string(),
  dialing: z.string(),
  ringing: z.string(),
  users: z.string(),
  since: z.string(),
  visit: z.string(),
})
export type LineWindowCopy = z.infer<typeof lineWindowSchema>

export const nowSchema = z.object({ label: z.string() })
export type Now = z.infer<typeof nowSchema>

export const careerCalendarSchema = z.object({
  title: z.string(),
  heading: z.string(),
  views: z.object({
    day: z.string(),
    week: z.string(),
    month: z.string(),
    year: z.string(),
    timeline: z.string(),
  }),
  today: z.string(),
  bookCall: z.string(),
  myCalendars: z.string(),
  calendars: z.object({
    yalo: z.string(),
    penaid: z.string(),
    cousant: z.string(),
    mayovest: z.string(),
    teaching: z.string(),
    builds: z.string(),
  }),
  now: z.string(),
  since: z.string(),
  visit: z.string(),
  onTheLineToday: z.string(),
  nothingThisYear: z.string(),
  /** `{year}` and `{role}` are filled in. */
  promoted: z.string(),
})
export type CareerCalendarCopy = z.infer<typeof careerCalendarSchema>

export const phoneSchema = z.object({
  lock: z.object({
    label: z.string(),
    swipe: z.string(),
    placeCall: z.string(),
    calendarNow: z.string(),
    trail: z.string(),
    stops: z.string(),
    now: z.string(),
  }),
  home: z.object({
    quickSettings: z.string(),
    on: z.string(),
    today: z.string(),
    apps: z.object({
      trail: z.string(),
      calendar: z.string(),
      files: z.string(),
      terminal: z.string(),
      toolkit: z.string(),
      classroom: z.string(),
      ring: z.string(),
      cv: z.string(),
    }),
    search: z.string(),
    searchPlaceholder: z.string(),
    noResults: z.string(),
    trailHeading: z.string(),
  }),
})
export type PhoneCopy = z.infer<typeof phoneSchema>

export const quickSchema = z.object({
  kicker: z.string(),
  heading: z.string(),
  rows: z.object({
    now: z.string(),
    stack: z.string(),
    where: z.string(),
    status: z.string(),
  }),
  stack: z.array(z.string()).min(1),
  allRoles: z.string(),
  /** Describes the photo for people who cannot see it. */
  photo: z.string(),
  actions: z.object({ cv: z.string(), ring: z.string(), walk: z.string() }),
})
export type QuickCopy = z.infer<typeof quickSchema>

export const bootSchema = z.object({
  name: z.string(),
  hint: z.string(),
  dialTone: z.string(),
  dialToneOn: z.string(),
  dialToneOff: z.string(),
})
export type BootCopy = z.infer<typeof bootSchema>

export const patchPanelSchema = z.object({
  title: z.string(),
  hintDrag: z.string(),
  hintTap: z.string(),
  users: z.string(),
  usersShort: z.string(),
  patch: z.string(),
  live: z.string(),
  connecting: z.string(),
})
export type PatchPanelCopy = z.infer<typeof patchPanelSchema>

export const scrollCableSchema = z.object({ next: z.string(), end: z.string() })
export type ScrollCableCopy = z.infer<typeof scrollCableSchema>

export const riverSchema = z.object({
  heading: z.string(),
  intro: z.string(),
  stops: z.array(z.string()).length(4),
  send: z.string(),
  next: z.string(),
  note: z.string(),
  delivered: z.string(),
  lit: z.string(),
  onward: z.string(),
})
export type RiverCopy = z.infer<typeof riverSchema>

export const switchRoomSchema = z.object({
  heading: z.string(),
  jobsHeading: z.string(),
  toolHint: z.string(),
  pluggedIn: z.string(),
  previous: z.string(),
  next: z.string(),
  toolkitHeading: z.string(),
})
export type SwitchRoomCopy = z.infer<typeof switchRoomSchema>

/** Which jobs each tool or chip (chapter 07) was used at, by its exact name. */
export const toolJobsSchema = z.record(z.string(), z.array(z.string()).min(1))
export type ToolJobs = z.infer<typeof toolJobsSchema>

export const callLogCopySchema = z.object({ openCalendar: z.string() })
export type CallLogCopy = z.infer<typeof callLogCopySchema>

export const finaleSchema = z.object({
  title: z.string(),
  intro: z.string(),
  lines: z.string(),
  packets: z.string(),
  languages: z.string(),
  chapters: z.string(),
  time: z.string(),
  ring: z.string(),
  cv: z.string(),
  replay: z.string(),
})
export type FinaleCopy = z.infer<typeof finaleSchema>

/** The home page in browser tabs, search results and share cards. */
export const homeSeoSchema = z.object({
  title: z.string(),
  suffix: z.string(),
  /** Search results cut off longer text. */
  description: z.string().min(70).max(160),
})
export type HomeSeo = z.infer<typeof homeSeoSchema>

export const cvDownloadSchema = z.object({
  label: z.string(),
  loading: z.string(),
  wait: z.string(),
  slow: z.string(),
  done: z.string(),
  doneNote: z.string(),
  failed: z.string(),
  failedNote: z.string(),
  again: z.string(),
  direct: z.string(),
  cancel: z.string(),
  close: z.string(),
})
export type CvDownloadCopy = z.infer<typeof cvDownloadSchema>

export const incomingCallSchema = z.object({
  label: z.string(),
  caller: z.string(),
  detail: z.string(),
  accept: z.string(),
  decline: z.string(),
  subject: z.string(),
  voicemail: z.string(),
  hello: z.string(),
  bye: z.string(),
  ringBack: z.string(),
  close: z.string(),
})
export type IncomingCallCopy = z.infer<typeof incomingCallSchema>

export const rushSchema = z.object({
  title: z.string(),
  play: z.string(),
  intro: z.string(),
  how: z.string(),
  start: z.string(),
  needs: z.string(),
  score: z.string(),
  right: z.string(),
  wrong: z.string(),
  drop: z.string(),
  timeUp: z.string(),
  patched: z.string(),
  dropped: z.string(),
  bestStreak: z.string(),
  best: z.string(),
  newBest: z.string(),
  share: z.string(),
  copied: z.string(),
  shareText: z.string(),
  again: z.string(),
  close: z.string(),
})
export type RushCopy = z.infer<typeof rushSchema>

const deadLineSchema = z.object({
  window: z.string(),
  label: z.string(),
  heading: z.string(),
  text: z.string(),
})
export const errorPagesSchema = z.object({
  /** A page that does not exist. */
  notFound: deadLineSchema.extend({ dialled: z.string() }),
  /** A page that crashed. */
  dropped: deadLineSchema.extend({
    redial: z.string(),
    tell: z.string(),
    subject: z.string(),
    body: z.string(),
  }),
  start: z.string(),
  map: z.string(),
})
export type ErrorPagesCopy = z.infer<typeof errorPagesSchema>
