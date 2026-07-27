import { useWindowDimensions } from 'react-native'

/** Comfortable reading / content column on large tablets */
export const CONTENT_MAX = 720
/** Two-column track start / exam landing */
export const SPLIT_BREAKPOINT = 768
/** Treat as tablet for type + spacing */
export const TABLET_BREAKPOINT = 744

export function useAppLayout() {
  const { width, height } = useWindowDimensions()
  const shortest = Math.min(width, height)
  const isTablet = shortest >= TABLET_BREAKPOINT
  const isLandscape = width > height
  const isSplit = width >= SPLIT_BREAKPOINT
  const contentPad = isTablet ? 36 : 22
  const maxContentWidth = isTablet ? Math.min(width - contentPad * 2, 980) : width
  const readableWidth = Math.min(maxContentWidth, CONTENT_MAX)

  return {
    width,
    height,
    isTablet,
    isLandscape,
    isSplit,
    contentPad,
    maxContentWidth,
    readableWidth,
    /** Two columns when wide enough and not a very narrow split */
    useTwoColumns: isSplit && width >= 820,
  }
}
