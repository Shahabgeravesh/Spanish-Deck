import type { FlashTrackId } from '../lib/tracks'

export type RootStackParamList = {
  Welcome: undefined
  Home: undefined
  Practice: { deck?: FlashTrackId } | undefined
  Stories: undefined
  Story: { storyId: string }
  Exam: undefined
}
