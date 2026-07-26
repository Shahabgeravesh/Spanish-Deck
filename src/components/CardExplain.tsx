import { StyleSheet, Text, View } from 'react-native'
import { resolveCardExample } from '../lib/cardExample'
import { colors, radius } from '../theme/tokens'
import { fonts } from '../theme/typography'

type Props = {
  tip?: string
  front?: string
  back?: string
  exampleEs?: string
  exampleEn?: string
  visible?: boolean
}

/** Compact example note under the card after reveal. */
export function CardExplain({
  tip,
  front,
  back,
  exampleEs,
  exampleEn,
  visible = true,
}: Props) {
  const example = resolveCardExample({
    front: front ?? '',
    back: back ?? '',
    tip,
    exampleEs,
    exampleEn,
  })

  if (!visible || (!tip && !example)) return null

  return (
    <View style={styles.wrap} accessibilityLiveRegion="polite">
      {example ? (
        <View style={styles.example}>
          <Text style={styles.es}>{example.es}</Text>
          <Text style={styles.en}>{example.en}</Text>
        </View>
      ) : tip ? (
        <Text style={styles.tip}>{tip}</Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 2,
  },
  example: {
    backgroundColor: colors.skySoft,
    borderRadius: radius.sm,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  es: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.ink,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  en: {
    marginTop: 4,
    fontFamily: fonts.ui,
    fontSize: 13,
    color: colors.inkMuted,
    lineHeight: 18,
  },
  tip: {
    fontFamily: fonts.ui,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkMuted,
    paddingHorizontal: 2,
  },
})
