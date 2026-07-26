import { Share, Platform } from 'react-native'
import type { StreakState } from './streak'
import { APP_NAME } from '../theme/brand'

const SITE = 'https://shahabgeravesh.github.io/Spanish-Flashcard/'

export async function shareProgress(opts: {
  streak?: StreakState
  overall: number
  cardsThisSession?: number
  deckLabel?: string
}): Promise<boolean> {
  const { streak, overall, cardsThisSession, deckLabel } = opts
  const lines = [
    `${APP_NAME} — I'm learning Spanish.`,
    streak && streak.streak > 0 ? `🔥 ${streak.streak}-day streak` : null,
    cardsThisSession
      ? `Just practiced ${cardsThisSession} cards${deckLabel ? ` in ${deckLabel}` : ''}.`
      : deckLabel
        ? `Working through ${deckLabel}.`
        : null,
    overall > 0 ? `Overall mastery: ${overall}%` : null,
    `Try it free: ${SITE}`,
  ].filter(Boolean) as string[]

  try {
    const result = await Share.share(
      Platform.OS === 'ios'
        ? { message: lines.join('\n'), url: SITE }
        : { message: lines.join('\n') },
    )
    return result.action === Share.sharedAction
  } catch {
    return false
  }
}

export async function shareStreak(streak: StreakState): Promise<boolean> {
  return shareProgress({ streak, overall: 0 })
}
