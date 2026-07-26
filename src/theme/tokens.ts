export const colors = {
  bg: '#F0F9FF',
  bgDeep: '#E0F2FE',
  surface: '#FFFFFF',
  ink: '#0C4A6E',
  inkMuted: '#64748B',
  line: '#BAE6FD',
  accent: '#0EA5E9',
  accentDeep: '#0369A1',
  accentSoft: '#E0F2FE',
  good: '#059669',
  goodSoft: '#D1FAE5',
  bad: '#E11D48',
  badSoft: '#FFE4E6',
  coral: '#F97316',
  lilac: '#8B5CF6',
  mint: '#14B8A6',
} as const

/** Short focused study burst — better than endless queues. */
export const SESSION_SIZE = 12

export const modes = {
  practice: {
    label: 'Practice',
    blurb: 'Flashcards in short sessions',
    tint: '#38BDF8',
  },
  stories: {
    label: 'Stories',
    blurb: 'Read a short night aloud',
    tint: '#A78BFA',
  },
  exam: {
    label: 'Exam',
    blurb: 'Check yourself without peeking',
    tint: '#FB923C',
  },
} as const

export type ModeId = keyof typeof modes

export const decks = {
  foundations: { label: 'Basics', tint: '#2DD4BF' },
  grammar: { label: 'Grammar', tint: '#FBBF24' },
  phrases: { label: 'Requests', tint: '#FB7185' },
  daily: { label: 'Daily', tint: '#4ADE80' },
  verbs: { label: 'Verbs', tint: '#A78BFA' },
  numbers: { label: 'Numbers', tint: '#FACC15' },
  colors: { label: 'Colors', tint: '#F472B6' },
} as const

export type DeckId = keyof typeof decks

/** @deprecated use DeckId — kept for older imports */
export type TrackId = DeckId | 'stories' | 'exam'

export const tracks = {
  ...Object.fromEntries(
    Object.entries(decks).map(([id, d]) => [
      id,
      { tint: d.tint, label: d.label, blurb: '' },
    ]),
  ),
  stories: { tint: modes.stories.tint, label: 'Stories', blurb: modes.stories.blurb },
  exam: { tint: modes.exam.tint, label: 'Exam', blurb: modes.exam.blurb },
} as const
