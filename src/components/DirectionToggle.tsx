import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme/tokens'

type Props = {
  reverse: boolean
  onChange: (reverse: boolean) => void
  learnLabel?: string
  recallLabel?: string
}

/** Learn (EN→ES) vs Recall (ES→EN) — replaces the old reverse switch. */
export function DirectionToggle({
  reverse,
  onChange,
  learnLabel = 'English → Español',
  recallLabel = 'Español → English',
}: Props) {
  return (
    <View style={styles.row} accessibilityRole="tablist">
      <Pressable
        style={[styles.btn, !reverse && styles.btnOn]}
        onPress={() => onChange(false)}
        accessibilityRole="tab"
        accessibilityState={{ selected: !reverse }}
      >
        <Text style={[styles.kicker, !reverse && styles.kickerOn]}>Learn</Text>
        <Text style={[styles.label, !reverse && styles.labelOn]}>
          {learnLabel}
        </Text>
      </Pressable>
      <Pressable
        style={[styles.btn, reverse && styles.btnOn]}
        onPress={() => onChange(true)}
        accessibilityRole="tab"
        accessibilityState={{ selected: reverse }}
      >
        <Text style={[styles.kicker, reverse && styles.kickerOn]}>Recall</Text>
        <Text style={[styles.label, reverse && styles.labelOn]}>
          {recallLabel}
        </Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  btn: {
    flex: 1,
    gap: 2,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  btnOn: {
    borderColor: colors.accentDeep,
    backgroundColor: colors.accentSoft,
  },
  kicker: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.inkMuted,
  },
  kickerOn: { color: colors.accentDeep },
  label: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 12,
    color: colors.ink,
    lineHeight: 16,
  },
  labelOn: { color: colors.ink },
})
