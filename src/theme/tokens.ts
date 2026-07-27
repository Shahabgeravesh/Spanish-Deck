/**
 * One shared sunlit palette — sky · mint · gold · coral.
 * Every screen should only pull from these tokens.
 */
export const colors = {
  bg: '#FFF8F1',
  bgDeep: '#FFE8D6',
  bgWarm: '#FFF1E6',
  surface: '#FFFFFF',
  surfaceMute: 'rgba(255, 255, 255, 0.82)',
  onAccent: '#FFFFFF',

  ink: '#143447',
  inkSoft: '#1F4A5F',
  inkMuted: '#5C7382',

  line: 'rgba(20, 52, 71, 0.10)',
  lineStrong: 'rgba(20, 52, 71, 0.18)',

  /** Family: sky */
  accent: '#0EA5E9',
  accentDeep: '#0284C7',
  accentSoft: '#DFF3FC',
  sky: '#38BDF8',
  skySoft: '#DFF3FC',

  /** Family: mint */
  mint: '#14B8A6',
  mintDeep: '#0F766E',
  mintSoft: '#D5F5F0',
  good: '#0F766E',
  goodSoft: '#D5F5F0',

  /** Family: gold */
  gold: '#E8A838',
  goldSoft: '#FBF0D4',

  /** Family: coral */
  coral: '#FF7A59',
  coralSoft: '#FFE8E0',
  rose: '#FF8A78',
  roseSoft: '#FFE8E0',

  bad: '#E11D48',
  badSoft: '#FFE4E6',

  sand: '#FFF7ED',
} as const

/** Same four hues, different emphasis per screen — keeps harmony. */
export const gradients = {
  hub: ['#6EB8F5', '#5ECEC0', '#F0C86A', '#F0A06A'] as const,
  welcome: ['#4AA8EE', '#3DB8A8', '#E8B84A', '#E87848'] as const,
  practice: ['#C5E4F7', '#C8F0EC', '#F7EBC8', '#F8E0D0'] as const,
  story: ['#B8E8DC', '#C5E4F7', '#F3E2A8', '#F5D5B8'] as const,
  exam: ['#F5D5B8', '#F3E2A8', '#C5E4F7', '#FFF7ED'] as const,
  continue: ['#0284C7', '#0D9488', '#CA8A04'] as const,
  cta: ['#E85A3A', '#E8A020'] as const,
} as const

export const space = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 32,
} as const

export const radius = {
  sm: 14,
  md: 18,
  lg: 22,
  xl: 28,
} as const

/** Soft resting depth — chips, secondary controls */
export const liftSoft = {
  shadowColor: '#0B2433',
  shadowOpacity: 0.07,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const

/** Standard card / mode row depth */
export const lift = {
  shadowColor: '#0B2433',
  shadowOpacity: 0.14,
  shadowRadius: 22,
  shadowOffset: { width: 0, height: 10 },
  elevation: 5,
} as const

/** Hero CTA / flashcard — tactile “under the hand” weight */
export const liftHero = {
  shadowColor: '#0B2433',
  shadowOpacity: 0.22,
  shadowRadius: 32,
  shadowOffset: { width: 0, height: 16 },
  elevation: 10,
} as const

/** Hairline highlight along the top edge of raised surfaces */
export const sheen = {
  colors: ['rgba(255,255,255,0.72)', 'rgba(255,255,255,0)'] as const,
  height: 1.5,
} as const

/** @deprecated Practice no longer uses session caps. */
export const SESSION_SIZE = 12

export const modes = {
  practice: {
    label: 'Practice',
    blurb: 'Flashcard decks',
    tint: colors.accent,
    soft: colors.skySoft,
  },
  stories: {
    label: 'Stories',
    blurb: 'Read and listen',
    tint: colors.mint,
    soft: colors.mintSoft,
  },
  exam: {
    label: 'Exam',
    blurb: 'Test what you know',
    tint: colors.coral,
    soft: colors.coralSoft,
  },
} as const

export type ModeId = keyof typeof modes

/** Deck accents stay inside the same four-hue family. */
export const decks = {
  foundations: { label: 'Foundations', tint: colors.mint },
  grammar: { label: 'Grammar', tint: colors.gold },
  phrases: { label: 'Requests', tint: colors.coral },
  daily: { label: 'Daily Life', tint: colors.mintDeep },
  verbs: { label: 'Verbs', tint: colors.rose },
  numbers: { label: 'Numbers', tint: colors.accent },
  colors: { label: 'Colors', tint: colors.sky },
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
  stories: {
    tint: modes.stories.tint,
    label: 'Stories',
    blurb: modes.stories.blurb,
  },
  exam: { tint: modes.exam.tint, label: 'Exam', blurb: modes.exam.blurb },
} as const
