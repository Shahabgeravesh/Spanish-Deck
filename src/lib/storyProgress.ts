import { kvGet, kvSet, kvRemove } from './storage'
import { canUseStorage } from './progress'

export const STORIES_KEY = 'habla:stories:v1'

export type StoryProgress = {
  understoodIds: string[]
}

function empty(): StoryProgress {
  return { understoodIds: [] }
}

export function loadStoryProgress(): StoryProgress {
  if (!canUseStorage()) return empty()
  try {
    const raw = kvGet(STORIES_KEY)
    if (!raw) return empty()
    const parsed = JSON.parse(raw) as Partial<StoryProgress>
    return {
      understoodIds: Array.isArray(parsed.understoodIds)
        ? parsed.understoodIds.filter((id) => typeof id === 'string')
        : [],
    }
  } catch {
    return empty()
  }
}

export function saveStoryProgress(next: StoryProgress): void {
  if (!canUseStorage()) return
  try {
    kvSet(STORIES_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
}

export function clearStoryProgress(): void {
  if (!canUseStorage()) return
  try {
    kvRemove(STORIES_KEY)
  } catch {
    // ignore
  }
}

export function markStoryUnderstood(
  progress: StoryProgress,
  storyId: string,
): StoryProgress {
  if (progress.understoodIds.includes(storyId)) return progress
  return { understoodIds: [...progress.understoodIds, storyId] }
}
