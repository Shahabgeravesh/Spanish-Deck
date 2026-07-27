import type { FlashTrackId } from '../lib/tracks'

export type RootStackParamList = {
  Welcome: undefined
  Home: undefined
  Practice:
    | {
        deck?: FlashTrackId
        /** Start in Recall (Español → English) */
        reverse?: boolean
        /** Start with card already revealed (post-tap state) */
        reveal?: boolean
      }
    | undefined
  Stories: undefined
  Story: { storyId: string }
  Exam: undefined
}
