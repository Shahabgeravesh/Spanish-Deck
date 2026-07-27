/**
 * Typography for Spanish Deck
 * - display: Source Serif 4 — expressive titles & Spanish answers
 * - ui: Source Sans 3 — readable controls and body
 */
export const fonts = {
  display: 'SourceSerif4_700Bold',
  displaySemi: 'SourceSerif4_600SemiBold',
  ui: 'SourceSans3_500Medium',
  uiSemi: 'SourceSans3_600SemiBold',
  uiBold: 'SourceSans3_700Bold',
} as const

/** Type roles — phone base; bump on tablet via typeScale() */
export const type = {
  brand: 34,
  display: 30,
  page: 28,
  section: 20,
  cardPrompt: 28,
  cardAnswer: 26,
  body: 16,
  button: 17,
  label: 14,
  progress: 13,
  meta: 13,
} as const

export type TypeRole = keyof typeof type

/** Slightly larger type on iPad / wide tablets without scaling everything. */
export function typeScale(role: TypeRole, tablet: boolean): number {
  const base = type[role]
  if (!tablet) return base
  const bump: Record<TypeRole, number> = {
    brand: 8,
    display: 6,
    page: 6,
    section: 3,
    cardPrompt: 6,
    cardAnswer: 5,
    body: 2,
    button: 1,
    label: 1,
    progress: 1,
    meta: 1,
  }
  return base + bump[role]
}
