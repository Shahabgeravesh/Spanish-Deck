import type { DeckId } from './tokens'

export const deckCopy: Record<
  DeckId,
  { title: string; subtitle: string; description: string }
> = {
  foundations: {
    title: 'Foundations',
    subtitle: 'Days, months, commands, routines, and more',
    description:
      'Build the vocabulary every learner needs. Reveal tips and Listen for pronunciation as you go.',
  },
  grammar: {
    title: 'Grammar',
    subtitle: 'Lessons and drills for key structures',
    description:
      'Practice core grammar forms until they feel automatic. Flip, listen, and mark yourself honestly.',
  },
  phrases: {
    title: 'Requests',
    subtitle: 'Intentions, polite asks, and connectors',
    description:
      'Practice English → Spanish requests. Flip, listen, and mark yourself until phrases stick.',
  },
  daily: {
    title: 'Daily Life',
    subtitle: 'Phrases for cafés, travel, hotels, and everyday talk',
    description:
      'Study real-world Spanish for cafés, travel, hotels, doctors, and more.',
  },
  verbs: {
    title: 'Verbs',
    subtitle: 'Present, past, and future conjugations',
    description:
      'Drill conjugations across tenses. Mastered forms move into your learned set.',
  },
  numbers: {
    title: 'Numbers',
    subtitle: '1 → 1,000,000 · Digits ↔ Spanish',
    description:
      'Learn irregular forms and regular patterns, then practice numbers up to one million.',
  },
  colors: {
    title: 'Colors',
    subtitle: 'Names, shades, and color phrases',
    description:
      'Learn Spanish color words, light and dark shades, and everyday lines like “¿De qué color es?”',
  },
}
