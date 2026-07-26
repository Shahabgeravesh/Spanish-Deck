import { Share, Platform } from 'react-native'
import { DAILY_GOAL, type StreakState } from './streak'

const SITE = 'https://shahabgeravesh.github.io/Spanish-Flashcard/'

export async function shareProgress(opts: {
  streak: StreakState
  overall: number
  cardsThisSession?: number
  deckLabel?: string
}): Promise<boolean> {
  const { streak, overall, cardsThisSession, deckLabel } = opts
  const lines = [
    `Habla — I'm learning Spanish.`,
    streak.streak > 0 ? `🔥 ${streak.streak}-day streak` : null,
    cardsThisSession
      ? `Just practiced ${cardsThisSession} cards${deckLabel ? ` in ${deckLabel}` : ''}.`
      : `Today: ${streak.cardsToday}/${DAILY_GOAL} cards.`,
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
