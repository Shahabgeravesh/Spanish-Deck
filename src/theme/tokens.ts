export const colors = {
  bg: '#FFF8F1',
  surface: '#FFFFFF',
  ink: '#1C1917',
  inkMuted: '#78716C',
  line: '#E7E5E4',
  accent: '#0D9488',
  accentDeep: '#0F766E',
  accentSoft: '#CCFBF1',
  good: '#059669',
  goodSoft: '#D1FAE5',
  bad: '#E11D48',
  badSoft: '#FFE4E6',
  sun: '#F59E0B',
  lilac: '#7C3AED',
  rose: '#E11D48',
  sky: '#2563EB',
} as const

export const tracks = {
  foundations: { tint: '#5EEAD4', label: 'Foundations', blurb: 'Days, commands, routines & more' },
  grammar: { tint: '#FDBA74', label: 'Grammar', blurb: 'Rules + drills' },
  phrases: { tint: '#FDA4AF', label: 'Requests', blurb: 'Polite asks & connectors' },
  daily: { tint: '#86EFAC', label: 'Daily life', blurb: 'Café, travel, commands' },
  verbs: { tint: '#C4B5FD', label: 'Verbs', blurb: 'Present, past, future' },
  numbers: { tint: '#FDE047', label: 'Numbers', blurb: '1 to 1,000,000' },
  colors: { tint: '#F9A8D4', label: 'Colors', blurb: 'Names & useful phrases' },
  stories: { tint: '#93C5FD', label: 'Stories', blurb: '31 nightly reads' },
  exam: { tint: '#FB923C', label: 'Exam', blurb: 'Test what you’ve learned' },
} as const

export type TrackId = keyof typeof tracks
