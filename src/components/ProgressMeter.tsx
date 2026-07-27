import { StyleSheet, Text, View } from 'react-native'
import { colors, radius, space } from '../theme/tokens'
import { fonts, type } from '../theme/typography'

type Props = {
  label: string
  percent: number
  detail?: string
  tint?: string
  size?: 'sm' | 'md'
}

export function ProgressMeter({
  label,
  percent,
  detail,
  tint = colors.accent,
  size = 'md',
}: Props) {
  const pct = Math.max(0, Math.min(100, Math.round(percent)))
  return (
    <View style={[styles.wrap, size === 'sm' && styles.wrapSm]}>
      <View style={styles.top}>
        <Text style={[styles.label, size === 'sm' && styles.labelSm]} numberOfLines={1}>
          {label}
        </Text>
        <Text style={[styles.pct, { color: tint }, size === 'sm' && styles.pctSm]}>
          {pct}%
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${pct}%`, backgroundColor: tint },
          ]}
        />
      </View>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
    padding: space.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  wrapSm: {
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    gap: 4,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    flex: 1,
    fontFamily: fonts.uiSemi,
    fontSize: type.label,
    color: colors.inkSoft,
  },
  labelSm: {
    fontSize: type.meta,
  },
  pct: {
    fontFamily: fonts.display,
    fontSize: type.section,
    letterSpacing: -0.4,
  },
  pctSm: {
    fontSize: type.label,
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.bgWarm,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  detail: {
    fontFamily: fonts.ui,
    fontSize: type.meta,
    color: colors.inkMuted,
  },
})
