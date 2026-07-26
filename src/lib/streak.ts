import { kvGet, kvSet } from './storage'
import { canUseStorage } from './progress'

const STREAK_KEY = 'habla:streak:v1'
export const DAILY_GOAL = 12

export type StreakState = {
  /** Current consecutive days with at least one practice card */
  streak: number
  /** Best streak ever */
  bestStreak: number
  /** YYYY-MM-DD of last day that counted toward streak */
  lastActiveDay: string | null
  /** Cards reviewed today */
  cardsToday: number
  /** Total cards ever reviewed */
  cardsAllTime: number
  /** Days practiced all time */
  daysPracticed: number
}

function todayKey(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function yesterdayKey(d = new Date()): string {
  const y = new Date(d)
  y.setDate(y.getDate() - 1)
  return todayKey(y)
}

function empty(): StreakState {
  return {
    streak: 0,
    bestStreak: 0,
    lastActiveDay: null,
    cardsToday: 0,
    cardsAllTime: 0,
    daysPracticed: 0,
  }
}

export function loadStreak(): StreakState {
  if (!canUseStorage()) return empty()
  try {
    const raw = kvGet(STREAK_KEY)
    if (!raw) return empty()
    const parsed = JSON.parse(raw) as Partial<StreakState>
    const state: StreakState = {
      streak: Math.max(0, Number(parsed.streak) || 0),
      bestStreak: Math.max(0, Number(parsed.bestStreak) || 0),
      lastActiveDay:
        typeof parsed.lastActiveDay === 'string' ? parsed.lastActiveDay : null,
      cardsToday: Math.max(0, Number(parsed.cardsToday) || 0),
      cardsAllTime: Math.max(0, Number(parsed.cardsAllTime) || 0),
      daysPracticed: Math.max(0, Number(parsed.daysPracticed) || 0),
    }
    return refreshDayBoundary(state)
  } catch {
    return empty()
  }
}

function saveStreak(state: StreakState): StreakState {
  if (!canUseStorage()) return state
  try {
    kvSet(STREAK_KEY, JSON.stringify(state))
  } catch {
    // ignore
  }
  return state
}

/** Roll cardsToday if calendar day changed; break streak if gap > 1 day. */
export function refreshDayBoundary(state: StreakState): StreakState {
  const today = todayKey()
  if (!state.lastActiveDay) {
    return state.cardsToday === 0 ? state : { ...state, cardsToday: 0 }
  }
  if (state.lastActiveDay === today) return state

  const next: StreakState = { ...state, cardsToday: 0 }
  // Missed a day → streak resets visually until they practice today
  if (state.lastActiveDay !== yesterdayKey()) {
    next.streak = 0
  }
  return saveStreak(next)
}

/**
 * Call after each reviewed card (Got it or Missed).
 * Returns updated streak state.
 */
export function recordCardReviewed(count = 1): StreakState {
  const prev = refreshDayBoundary(loadStreak())
  const today = todayKey()
  const isNewDay = prev.lastActiveDay !== today

  let streak = prev.streak
  if (isNewDay) {
    if (prev.lastActiveDay === yesterdayKey()) streak = prev.streak + 1
    else streak = 1
  }

  const next: StreakState = {
    streak,
    bestStreak: Math.max(prev.bestStreak, streak),
    lastActiveDay: today,
    cardsToday: (isNewDay ? 0 : prev.cardsToday) + count,
    cardsAllTime: prev.cardsAllTime + count,
    daysPracticed: prev.daysPracticed + (isNewDay ? 1 : 0),
  }
  return saveStreak(next)
}

export function dailyGoalMet(state: StreakState = loadStreak()): boolean {
  return state.cardsToday >= DAILY_GOAL
}

export function goalProgress(state: StreakState = loadStreak()): number {
  return Math.min(1, state.cardsToday / DAILY_GOAL)
}
