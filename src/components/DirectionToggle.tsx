import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, radius } from '../theme/tokens'
import { fonts } from '../theme/typography'

type Props = {
  reverse: boolean
  onChange: (reverse: boolean) => void
}

/** Compact Learn / Recall control. */
export function DirectionToggle({ reverse, onChange }: Props) {
  return (
    <View style={styles.row} accessibilityRole="tablist">
      <Pressable
        style={[styles.btn, !reverse && styles.btnOn]}
        onPress={() => onChange(false)}
        accessibilityRole="tab"
        accessibilityState={{ selected: !reverse }}
      >
        <Text style={[styles.label, !reverse && styles.labelOn]}>Learn</Text>
      </Pressable>
      <Pressable
        style={[styles.btn, reverse && styles.btnOn]}
        onPress={() => onChange(true)}
        accessibilityRole="tab"
        accessibilityState={{ selected: reverse }}
      >
        <Text style={[styles.label, reverse && styles.labelOn]}>Recall</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 4,
    padding: 3,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMute,
    alignSelf: 'flex-start',
  },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: radius.sm - 2,
  },
  btnOn: {
    backgroundColor: colors.surface,
  },
  label: {
    fontFamily: fonts.uiBold,
    fontSize: 13,
    color: colors.inkMuted,
  },
  labelOn: { color: colors.ink },
})
