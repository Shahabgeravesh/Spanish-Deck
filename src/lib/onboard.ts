import { kvGet, kvSet } from './storage'
import { canUseStorage } from './progress'

const ONBOARD_KEY = 'habla:onboard:v1'

export type OnboardState = {
  seenWelcome: boolean
}

export function loadOnboard(): OnboardState {
  if (!canUseStorage()) return { seenWelcome: false }
  try {
    const raw = kvGet(ONBOARD_KEY)
    if (!raw) return { seenWelcome: false }
    const parsed = JSON.parse(raw) as Partial<OnboardState>
    return { seenWelcome: Boolean(parsed.seenWelcome) }
  } catch {
    return { seenWelcome: false }
  }
}

export function markWelcomeSeen(): void {
  if (!canUseStorage()) return
  try {
    kvSet(ONBOARD_KEY, JSON.stringify({ seenWelcome: true }))
  } catch {
    // ignore
  }
}
