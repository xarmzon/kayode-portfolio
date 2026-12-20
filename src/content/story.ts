import type {
  BootCopy,
  CallLogCopy,
  CallLogEntry,
  ErrorPagesCopy,
  FinaleCopy,
  IncomingCallCopy,
  RushCopy,
  CareerCalendarCopy,
  CvDownloadCopy,
  HomeSeo,
  ChipRow,
  Classroom,
  Hero,
  Language,
  Line,
  LineWindowCopy,
  Now,
  PatchPanelCopy,
  PhoneCopy,
  QuickCopy,
  RiverCopy,
  ScrollCableCopy,
  Ring,
  StatusBar,
  SwitchRoomCopy,
  Tool,
  ToolJobs,
  TrailMap,
} from './schema'

/** Chapters 00–01. */
export const hero: Hero = {
  kicker:
    "Hi, I'm Kayode Samson Adelola — Rastaxarm on the wire. Full-stack lead developer in fintech.",
  heading: 'I put businesses on a live line to the people they serve.',
  sub: 'I build the Go, C# and Node services and the Angular and React screens on top of them — so every request, payment and notification actually gets through.',
  actions: { primary: 'Walk the trail', secondary: 'Grab the CV' },
}

/** Chapters 02, 03 and 05. */
export const lines: Line[] = [
  {
    id: 'yalo',
    chapter: 'yalo',
    line: 'Line 01',
    company: 'YALO',
    role: 'Full-Stack Lead Developer',
    since: 2025,
    site: 'https://yalo.ng',
    kicker: 'Connecting YALO → renters and their employers.',
    heading: 'Keeping YALO on a live line with every renter it houses.',
    body: "As lead developer, I own YALO's backend and frontend end to end — the services and APIs, the customer dashboards, the admin portals and the employee marketplace — plus the team's Zoho CRM widget platform.",
    tags: ['Angular', 'C# · ASP.NET Core', 'TypeScript', 'Zoho CRM + Deluge', 'AWS'],
  },
  {
    id: 'penaid',
    chapter: 'penaid',
    line: 'Line 02',
    company: 'Penaid',
    role: 'Senior Developer',
    since: 2023,
    site: 'https://penaid.co',
    heading: 'Putting Penaid on a direct line to every pensioner and student it backs.',
    body: 'Full-stack across the platform: high-performance services and APIs built for speed and concurrency, wired to frontends I take from Figma to production.',
    tags: ['Go', 'Angular', 'React', 'TypeScript', 'REST APIs', 'AWS', 'Zoho Desk'],
    action: { label: 'Visit penaid.co', href: 'https://penaid.co' },
  },
  {
    id: 'cousant',
    chapter: 'garden',
    line: 'Line 03',
    company: 'Cousant',
    role: 'Consultant Software Developer',
    since: 2026,
    heading: "Planting products for Cousant's clients.",
    body: 'The admin dashboard behind {fundron} — and the front end of a Zoho Sigma extension for a cooperative savings platform.',
    tags: [],
  },
]

export const fundron = { label: 'Fundron', href: 'https://fundtronpartners.com/' }

/** Chapter 06. */
export const languages: Language[] = [
  {
    name: 'TypeScript',
    usedAt: ['Penaid', 'YALO', 'Cousant'],
    uses: [
      'Node.js and Express services on AWS',
      'Angular, React and TanStack frontends',
      'Zoho CRM widgets and their Deluge functions',
      'Real-time WebSocket notifications at Penaid',
    ],
    snippet: 'const ring = (line: string) => `Ringing ${line}…`',
  },
  {
    name: 'C#',
    usedAt: ['YALO'],
    uses: [
      'Backend services and APIs in ASP.NET Core and EF Core',
      'CRM-as-code tooling that provisions Zoho CRM from version control',
      'Manager-based services over a DDD domain model',
    ],
    snippet: 'Console.WriteLine($"Ringing {line}…");',
  },
  {
    name: 'Go',
    usedAt: ['Penaid'],
    uses: [
      'API services and backend',
      'Concurrent request handling with typed contracts',
      'Lean services that keep infrastructure small',
    ],
    snippet: 'fmt.Printf("Ringing %s…\\n", line)',
  },
  {
    name: 'Deluge',
    usedAt: ['YALO', 'Cousant'],
    uses: [
      'Zoho CRM functions and workflow automation',
      'Server-side functions that power the CRM widgets',
      'Logic behind installable Zoho CRM extensions',
    ],
    snippet: 'info "Ringing " + line + "…";',
  },
]

/** Chapter 07. */
export const tools: Tool[] = [
  { name: 'React', use: 'Component UIs' },
  { name: 'TanStack Start', use: 'SSR apps' },
  { name: 'Next.js', use: 'Fast company sites and portals' },
  { name: 'Vite', use: 'Instant dev, lean builds' },
  { name: 'TanStack Router', use: 'Type-safe routes, the backbone of the Fundron admin' },
  { name: 'TanStack Query', use: 'Server state' },
  { name: 'TanStack Form', use: 'Type-safe forms' },
  { name: 'TanStack Table', use: 'Headless data grids' },
  { name: 'Zod', use: 'One schema for forms and API parsing' },
  { name: 'shadcn/ui', use: 'Accessible components owned in the codebase' },
  { name: 'Tailwind CSS', use: 'Utility-first styling' },
  { name: 'Angular', use: 'Signals-based dashboards' },
  { name: 'PrimeNG', use: 'Angular component library' },
]

export const chipRows: ChipRow[] = [
  {
    label: 'Backend',
    chips: ['Node.js', 'Express', 'ASP.NET Core', 'EF Core', 'Go', 'WordPress · PHP'],
  },
  {
    label: 'Cloud',
    chips: ['AWS', 'AWS Lambda', 'SQS · SNS', 'API Gateway', 'S3', 'Serverless', 'Docker · Nginx'],
  },
  { label: 'Data', chips: ['MongoDB', 'PostgreSQL', 'SQL Server', 'Redis'] },
  { label: 'Zoho', chips: ['CRM', 'Sigma · ZET', 'CRM Widgets', 'WorkDrive', 'Books', 'Desk'] },
]

/** Chapter 08, newest first. */
export const callLog: CallLogEntry[] = [
  {
    year: 2026,
    where: 'Cousant Limited',
    role: 'Consultant Software Developer',
    line: 'Fundron admin frontend and a Zoho Sigma extension',
    current: true,
    calendar: 'cousant',
    short: 'Consultant',
  },
  {
    year: 2025,
    where: 'YALO',
    role: 'Full-Stack Lead Developer',
    line: 'Backend and frontend end to end',
    current: true,
    promotedFrom: { role: 'Frontend Developer', year: 2026 },
    calendar: 'yalo',
    site: 'https://yalo.ng',
  },
  {
    year: 2023,
    where: 'Penaid',
    role: 'Senior Developer',
    line: 'Full-stack across the platform, and training interns in Angular and backend development',
    current: true,
    promotedFrom: { role: 'Software Developer', year: 2026 },
    calendar: 'penaid',
    site: 'https://penaid.co',
  },
  {
    year: 2023,
    where: 'Cousant Limited',
    role: 'Consultant Software Developer',
    line: 'Client and admin portals in React and Next.js — 30+ components, 90+ pages',
    calendar: 'cousant',
    short: 'Consultant',
  },
  {
    year: 2022,
    where: 'Cousant Limited',
    role: 'Consultant (contract)',
    line: 'APIs and admin systems with React, Express and MongoDB on Docker and Nginx',
    calendar: 'cousant',
    short: 'Contract',
  },
  {
    year: 2022,
    where: 'Mayovest',
    role: 'Website Developer',
    line: 'Built mayovest.com on WordPress and still looks after it, with custom plugins for trainee certificates and a video carousel',
    current: true,
    calendar: 'mayovest',
    site: 'https://mayovest.com',
    short: 'Website',
  },
  {
    year: 2022,
    where: 'Mayovest',
    role: 'Web Development Trainer',
    line: 'Taught HTML, CSS, JavaScript and React; paused in 2026',
    end: 2026,
    calendar: 'mayovest',
    site: 'https://mayovest.com',
    short: 'Web trainer',
  },
  {
    year: 2021,
    where: 'Naurix Limited',
    role: 'Full-Stack Web Developer',
    line: 'Company site in Next.js — 11 pages, 33 components, on Vercel',
    calendar: 'builds',
    short: 'Web developer',
  },
  {
    year: 2019,
    where: 'University of Ilorin',
    role: 'Full-Stack Web Developer',
    line: 'A digital election platform used across faculties, plus a web CBT exam system',
    calendar: 'builds',
    short: 'Web developer',
  },
  {
    year: 2017,
    where: 'University of Ilorin',
    role: 'Programming Trainer',
    line: 'Taught C/C++, Fortran, LaTeX and web development, 2017–2021',
    calendar: 'teaching',
    end: 2021,
  },
]

/** Chapter 09. */
export const classroom: Classroom = {
  heading: 'The classroom',
  items: [
    {
      title: 'Penaid, now',
      body: 'Training interns in Angular, and in backend development with JavaScript and TypeScript.',
    },
    {
      title: 'University of Ilorin, 2017–2021',
      body: 'Taught students to program: C/C++, Fortran, LaTeX and web development.',
    },
    {
      title: 'Mayovest, 2022–2026',
      body: 'Taught HTML, CSS, JavaScript and React to build interactive websites and apps. Teaching there is paused; still the site’s web developer.',
    },
    {
      title: 'Field manuals',
      body: 'Self-contained, single-file HTML developer books.',
    },
  ],
  foundationLabel: 'Foundation',
  foundation: 'B.Sc. Mathematics, University of Ilorin, 2021.',
  board: {
    title: 'Today’s lesson: Hello, line',
    replay: 'Replay the lesson',
    lines: [
      { language: 'C', where: 'University of Ilorin', code: 'printf("Hello, line\\n");' },
      { language: 'Fortran', where: 'University of Ilorin', code: "print *, 'Hello, line'" },
      { language: 'LaTeX', where: 'University of Ilorin', code: '\\texttt{Hello, line}' },
      { language: 'HTML', where: 'Mayovest', code: '<p>Hello, line</p>' },
      { language: 'TypeScript', where: 'Penaid', code: "console.log('Hello, line')" },
    ],
  },
}

/** Chapter 10. */
export const ring: Ring = {
  heading: 'Got a product that needs a live line?',
  dial: {
    hold: 'Hold to ring the line',
    release: 'Release to ring',
    ringing: 'Ringing…',
    hint: 'Press and hold until the dial is full',
  },
  actions: { ring: 'Ring the line', cv: 'Download CV', replay: 'Replay' },
}

/** The always-on call-status bar. */
export const statusBar: StatusBar = {
  live: 'On the line',
  chapterLabel: 'CH',
  offTrail: 'Off the trail',
  map: 'Switchboard map',
  skip: 'Skip the call — show me the CV',
  skipShort: 'CV',
}

/** /map. */
export const trailMap: TrailMap = {
  kicker: 'Switchboard map · a place to walk, not a page to scroll',
  heading: 'Welcome to the trail.',
  highlight: 'Every stop has a story.',
  sub: 'Eleven stops through one coding-in-nature world. Every stop has its own link — share /trail/penaid and it opens right there.',
  youAreHere: 'You are here',
  startHere: 'Start here',
  resume: 'Pick up where you left off',
  legend: { visited: 'Visited', here: 'You are here', ahead: 'Not yet' },
}

/** Labels on the line windows (02, 03, 05). */
export const lineWindow: LineWindowCopy = {
  live: 'Live',
  dialing: 'Dialing…',
  ringing: 'Ringing',
  users: 'Its users',
  since: 'since',
  visit: 'Visit',
}

/** Marks roles Kayode still holds. */
export const now: Now = { label: 'Now' }

/** /calendar, the Career Calendar app. */
export const careerCalendar: CareerCalendarCopy = {
  title: 'Career Calendar',
  heading: 'Every line I’ve patched',
  views: { day: 'Day', week: 'Week', month: 'Month', year: 'Year', timeline: 'Timeline' },
  today: 'Today',
  bookCall: 'Book a call',
  myCalendars: 'My calendars',
  calendars: {
    yalo: 'YALO',
    penaid: 'Penaid',
    cousant: 'Cousant',
    mayovest: 'Mayovest',
    teaching: 'Teaching',
    builds: 'Builds',
  },
  now: 'Now',
  since: 'Since',
  visit: 'Visit',
  onTheLineToday: 'On the line today',
  nothingThisYear: 'No new lines this year.',
  promoted: 'Promoted {year} · from {role}',
}

/** KayodeOS on phones: the lock screen on / and the home screen on /map. */
export const phone: PhoneCopy = {
  lock: {
    label: 'KayodeOS lock screen',
    swipe: 'Swipe up to place your call',
    placeCall: 'Place your call',
    calendarNow: 'Calendar · now',
    trail: 'Trail',
    stops: 'stops',
    now: 'now',
  },
  home: {
    quickSettings: 'Quick settings · languages',
    on: 'On',
    today: 'Today',
    apps: {
      trail: 'Trail',
      calendar: 'Calendar',
      files: 'Files',
      terminal: 'Terminal',
      toolkit: 'Toolkit',
      classroom: 'Classroom',
      ring: 'Ring',
      cv: 'CV',
    },
    search: 'Search my work',
    searchPlaceholder: 'Search my work — “Zoho”, “Go”, “2019”…',
    noResults: 'No lines match that yet.',
    trailHeading: 'Every stop on the trail',
  },
}

/** /quick, the 60-second version for recruiters. */
export const quick: QuickCopy = {
  kicker: 'The 60-second version',
  heading: 'No trail, no toys — just the facts.',
  rows: { now: 'Now', stack: 'Stack', where: 'Where', status: 'Status' },
  stack: ['TypeScript', 'C#', 'Go', 'Deluge', 'Angular', 'React', 'AWS'],
  allRoles: 'Every role, newest first',
  photo: 'Kayode at his desk, smiling, in a headset, with code on the laptop in front of him.',
  actions: { cv: 'Download CV', ring: 'Ring the line', walk: 'Walk the trail' },
}

/** Chapter 00's operator boot and its dial tone. */
export const boot: BootCopy = {
  name: 'KAYODE',
  hint: 'Tap or press any key to connect',
  dialTone: 'Dial tone',
  dialToneOn: 'On',
  dialToneOff: 'Off',
}

/** Chapter 01's patch panel. `{company}` is replaced with the line's company. */
export const patchPanel: PatchPanelCopy = {
  title: 'Patch panel · live',
  hintDrag: 'Drag a plug into Their users',
  hintTap: 'Tap a jack to patch it through',
  users: 'Their users',
  usersShort: 'Users',
  patch: 'Patch {company} through to their users',
  live: 'Live',
  connecting: 'Connecting {company}…',
}

/** The cable down each chapter. `{chapter}` is the next chapter's number and title. */
export const scrollCable: ScrollCableCopy = {
  next: 'Next on the line: {chapter}',
  end: 'End of the line',
}

/** Chapter 04's river toy. `{n}` is a count. */
export const river: RiverCopy = {
  heading: 'Send a packet',
  intro:
    'A breather between lines: drop a packet in and watch it ride from the users to the business.',
  stops: ['Users', '···', '···', 'Business'],
  send: 'Send a packet',
  next: 'Next stop',
  note: 'Every packet lands once',
  delivered: '{n} delivered',
  lit: 'Line 03 is lit',
  onward: 'On to Cousant',
}

/** Chapters 06 (languages) and 07 (toolkit). */
export const switchRoom: SwitchRoomCopy = {
  heading: 'Four languages, and what each was used for.',
  jobsHeading: 'Where I used it',
  toolHint: 'Hover or tap a tool to see where it was used',
  pluggedIn: 'Plugged in',
  previous: 'Previous language',
  next: 'Next language',
  toolkitHeading: 'The toolkit, each with its use.',
}

/**
 * Chapter 07: where each tool or chip was used, by its exact name in `tools`
 * or `chipRows`, as Kayode confirmed. "This portfolio" is this site itself.
 * Tools left out show no cables.
 */
export const toolJobs: ToolJobs = {
  React: ['Penaid', 'Cousant', 'Naurix'],
  'Next.js': ['Cousant', 'Naurix'],
  'TanStack Router': ['Cousant'],
  Angular: ['YALO', 'Penaid'],
  // Node also runs the JavaScript tooling (Vite, the Angular CLI) wherever it is used.
  'Node.js': ['Penaid', 'YALO', 'Cousant'],
  Express: ['Cousant'],
  'ASP.NET Core': ['YALO'],
  'EF Core': ['YALO'],
  Go: ['Penaid'],
  'Docker · Nginx': ['Cousant'],
  MongoDB: ['Cousant'],
  CRM: ['YALO'],
  'CRM Widgets': ['YALO'],
  'Sigma · ZET': ['Cousant'],
  Desk: ['Penaid'],
  'WordPress · PHP': ['Mayovest'],
  'TanStack Query': ['Penaid', 'YALO', 'Cousant'],
  'TanStack Table': ['Cousant'],
  'TanStack Form': ['Cousant'],
  Zod: ['Cousant'],
  Vite: ['Penaid', 'YALO', 'Cousant'],
  'Tailwind CSS': ['Penaid', 'YALO', 'Cousant'],
  'shadcn/ui': ['Cousant'],
  WorkDrive: ['YALO'],
  Books: ['YALO'],
  PrimeNG: ['Penaid', 'YALO'],
  // AWS as a whole; the exact services are deliberately not mapped to a job.
  AWS: ['YALO', 'Penaid'],
  'TanStack Start': ['This portfolio'],
}

/** Chapter 08's call log. */
export const callLogCopy: CallLogCopy = { openCalendar: 'Open the Career Calendar' }

/** Chapter 10's finale: the visitor's own call log. */
export const finale: FinaleCopy = {
  title: 'Your call log',
  intro: 'Here is how your call went.',
  lines: 'Lines connected',
  packets: 'Packets sent',
  languages: 'Languages spoken',
  chapters: 'Chapters visited',
  time: 'Time on the line',
  ring: 'Ring the line',
  cv: 'Download CV',
  replay: 'Replay',
}

/** The home page in browser tabs, search results and share cards. */
export const homeSeo: HomeSeo = {
  title: 'Kayode is on the line',
  suffix: 'Full-stack lead developer',
  description:
    'Pick up and walk a night trail wired like an old telephone exchange. I build fintech products end to end, and I am open to a new role or freelance work.',
}

/** The notice shown while the CV downloads. */
export const cvDownload: CvDownloadCopy = {
  label: 'CV download',
  loading: 'Getting the CV…',
  wait: 'It will save to your device.',
  slow: 'Your connection is slow, but it is still coming. No need to tap again.',
  done: 'The CV is here.',
  doneNote: 'Look in your downloads.',
  failed: 'The CV did not arrive.',
  failedNote: 'Check your connection, then try again.',
  again: 'Try again',
  direct: 'Open it directly',
  cancel: 'Cancel',
  close: 'Close',
}

/** The "Kayode is calling…" easter egg: type "ring", sit idle, or long-press the logo. */
export const incomingCall: IncomingCallCopy = {
  label: 'Incoming call',
  caller: 'Kayode is calling…',
  detail: 'Full-stack developer · Ilorin, Nigeria',
  accept: 'Accept',
  decline: 'Decline',
  subject: 'Returning your call',
  voicemail: 'No problem. I’ll leave a voicemail.',
  hello: 'Hi, it’s Kayode.',
  bye: 'Ring me back any time.',
  ringBack: 'Ring back',
  close: 'Close',
}

/** Switchboard Rush, the optional 30-second game on the map page. */
export const rush: RushCopy = {
  title: 'Switchboard Rush',
  play: 'Play Switchboard Rush',
  intro:
    'A 30-second game. Calls flash in, each needing a tool. Patch each call to the job where I used that tool, before it drops.',
  how: 'Tap a line, or press 1, 2 or 3. Patch fast and in a row for more points.',
  start: 'Start',
  needs: 'Needs',
  score: 'Score',
  right: 'Patched',
  wrong: 'Wrong line',
  drop: 'Dropped',
  timeUp: 'Time’s up',
  patched: 'Calls patched',
  dropped: 'Calls missed',
  bestStreak: 'Best streak',
  best: 'Your best',
  newBest: 'New best!',
  share: 'Share score',
  copied: 'Copied. Paste it anywhere.',
  shareText: 'I patched {patched} calls on Kayode’s switchboard and scored {score}. Beat it:',
  again: 'Play again',
  close: 'Close',
}

/** The page for a wrong address, and the page for a crash. */
export const errorPages: ErrorPagesCopy = {
  notFound: {
    window: 'Line not found',
    label: 'Error 404',
    heading: 'Nobody picks up here.',
    text: 'This page does not exist. The link may be old, or the address may have a typo.',
    dialled: 'You dialled',
  },
  dropped: {
    window: 'Call dropped',
    label: 'Something broke',
    heading: 'The line dropped.',
    text: 'That is on my side, not yours. Redial to load the page again; it usually works.',
    redial: 'Redial',
    tell: 'Still broken? Tell me',
    subject: 'A page on your site is broken',
    body: 'This page broke:',
  },
  start: 'Back to the start',
  map: 'Open the map',
}
