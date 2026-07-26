import { StyleSheet, Text, View } from 'react-native'
import { resolveCardExample } from '../lib/cardExample'
import { colors } from '../theme/tokens'

type Props = {
  tip?: string
  front?: string
  back?: string
  exampleEs?: string
  exampleEn?: string
  visible?: boolean
}

/** Example-first learning note under the card after reveal. */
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
          <Text style={styles.label}>Example</Text>
          <Text style={styles.es}>{example.es}</Text>
          <Text style={styles.en}>{example.en}</Text>
        </View>
      ) : null}
      {tip ? (
        <View style={styles.why}>
          <Text style={styles.label}>Why it works</Text>
          <Text style={styles.tip}>{tip}</Text>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 14,
    gap: 10,
  },
  example: {
    backgroundColor: 'rgba(14, 116, 144, 0.08)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(14, 116, 144, 0.14)',
  },
  why: {
    paddingHorizontal: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.inkMuted,
    marginBottom: 6,
  },
  es: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.ink,
    lineHeight: 26,
  },
  en: {
    marginTop: 4,
    fontSize: 14,
    color: colors.inkMuted,
    lineHeight: 20,
  },
  tip: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkMuted,
  },
})
