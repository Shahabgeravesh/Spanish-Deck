import { StyleSheet, Text, View } from 'react-native'
import { colors, radius } from '../theme/tokens'
import { fonts } from '../theme/typography'
import type { DeckId } from '../theme/tokens'

const GLYPH: Record<DeckId | 'stories' | 'exam', string> = {
  foundations: 'Aa',
  grammar: '¿',
  phrases: '…',
  daily: '◈',
  verbs: 'vb',
  numbers: '12',
  colors: '◉',
  stories: '¶',
  exam: '✓',
}

type Props = {
  id: DeckId | 'stories' | 'exam'
  tint: string
  size?: number
}

/** Compact track identity mark — color + glyph, no external assets. */
export function TrackMark({ id, tint, size = 56 }: Props) {
  return (
    <View
      style={[
        styles.mark,
        {
          width: size,
          height: size,
          borderRadius: size > 48 ? radius.lg : radius.md,
          backgroundColor: tint,
        },
      ]}
    >
      <View style={styles.sheen} />
      <Text
        style={[
          styles.glyph,
          { fontSize: size * 0.32, lineHeight: size * 0.38 },
        ]}
      >
        {GLYPH[id]}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '42%',
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  glyph: {
    fontFamily: fonts.display,
    color: colors.onAccent,
    letterSpacing: -0.5,
  },
})
