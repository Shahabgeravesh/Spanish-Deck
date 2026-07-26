import { cards as phraseCards } from '../data/cards'
import { foundationCards } from '../data/foundations'
import { dailyPhraseCards } from '../data/dailyPhrases'
import { grammarCards } from '../data/grammar'
import { numberCards } from '../data/numberCards'
import { colorCards } from '../data/colors'
import {
  verbCards,
  filterVerbCards,
  type VerbCard,
} from '../data/verbs'
import type { DeckCard } from '../lib/progress'
import type { TrackId } from '../theme/tokens'

export type StudyCard = DeckCard & {
  tip?: string
  speak?: string
  exampleEs?: string
  exampleEn?: string
}

export type FlashTrackId = Exclude<TrackId, 'stories' | 'exam'>

type TrackDef = {
  id: FlashTrackId
  storageKey: string
  deck: StudyCard[]
}

function asStudy(
  cards: {
    id: number
    front: string
    back: string
    tip?: string
    speak?: string
    exampleEs?: string
    exampleEn?: string
  }[],
): StudyCard[] {
  return cards.map((c) => ({
    id: c.id,
    front: c.front,
    back: c.back,
    tip: c.tip,
    speak: c.speak,
    exampleEs: c.exampleEs,
    exampleEn: c.exampleEn,
  }))
}

export const FLASH_TRACKS: Record<FlashTrackId, TrackDef> = {
  foundations: {
    id: 'foundations',
    storageKey: 'habla:foundations:v1',
    deck: asStudy(foundationCards),
  },
  grammar: {
    id: 'grammar',
    storageKey: 'habla:grammar:v1',
    deck: asStudy(grammarCards),
  },
  phrases: {
    id: 'phrases',
    storageKey: 'habla:phrases:v1',
    deck: asStudy(phraseCards),
  },
  daily: {
    id: 'daily',
    storageKey: 'habla:daily-phrases:v1',
    deck: asStudy(dailyPhraseCards),
  },
  verbs: {
    id: 'verbs',
    storageKey: 'habla:verbs:v1',
    deck: asStudy(verbCards as VerbCard[]),
  },
  numbers: {
    id: 'numbers',
    storageKey: 'habla:numbers:v1',
    deck: asStudy(numberCards),
  },
  colors: {
    id: 'colors',
    storageKey: 'habla:colors:v1',
    deck: asStudy(colorCards),
  },
}

export function getFlashDeck(track: FlashTrackId): StudyCard[] {
  if (track === 'verbs') {
    return asStudy(filterVerbCards(verbCards, { group: 'all', tenses: 'all' }))
  }
  return FLASH_TRACKS[track].deck
}
