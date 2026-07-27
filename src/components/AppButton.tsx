import type { ReactNode } from 'react'
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, gradients, lift, liftHero, radius } from '../theme/tokens'
import { fonts, type } from '../theme/typography'
import { PressDepth } from './PressDepth'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'back'

type Props = {
  label: string
  onPress?: () => void
  disabled?: boolean
  variant?: ButtonVariant
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
  icon?: ReactNode
  compact?: boolean
}

/**
 * Shared button system — min 44pt height, clear hierarchy, tactile press.
 */
export function AppButton({
  label,
  onPress,
  disabled,
  variant = 'primary',
  style,
  accessibilityLabel,
  icon,
  compact,
}: Props) {
  const minH = compact ? 44 : 52

  if (variant === 'primary') {
    return (
      <PressDepth
        onPress={onPress}
        disabled={disabled}
        depth={0.04}
        haptic="medium"
        accessibilityLabel={accessibilityLabel ?? label}
        style={[styles.wrap, { minHeight: minH }, style]}
      >
        <LinearGradient
          colors={[...gradients.cta]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.face, styles.primaryFace, { minHeight: minH }]}
        >
          <View style={styles.sheen} />
          {icon}
          <Text style={styles.primaryText} numberOfLines={1}>
            {label}
          </Text>
        </LinearGradient>
      </PressDepth>
    )
  }

  const faceStyle =
    variant === 'secondary'
      ? styles.secondaryFace
      : variant === 'danger'
        ? styles.dangerFace
        : variant === 'back'
          ? styles.backFace
          : styles.ghostFace

  const textStyle =
    variant === 'secondary'
      ? styles.secondaryText
      : variant === 'danger'
        ? styles.dangerText
        : variant === 'back'
          ? styles.backText
          : styles.ghostText

  return (
    <PressDepth
      onPress={onPress}
      disabled={disabled}
      depth={0.03}
      haptic={variant === 'danger' ? 'selection' : 'light'}
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.wrap, { minHeight: minH }, style]}
    >
      <View style={[styles.face, faceStyle, { minHeight: minH }]}>
        {icon}
        <Text style={textStyle} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </PressDepth>
  )
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.md,
    overflow: 'hidden',
    alignSelf: 'stretch',
  },
  face: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
    borderRadius: radius.md,
  },
  primaryFace: {
    ...liftHero,
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  primaryText: {
    fontFamily: fonts.uiBold,
    fontSize: type.button,
    color: colors.onAccent,
    letterSpacing: -0.2,
  },
  secondaryFace: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    ...lift,
  },
  secondaryText: {
    fontFamily: fonts.uiBold,
    fontSize: type.button,
    color: colors.ink,
    letterSpacing: -0.2,
  },
  ghostFace: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.line,
  },
  ghostText: {
    fontFamily: fonts.uiSemi,
    fontSize: type.button,
    color: colors.accentDeep,
  },
  dangerFace: {
    backgroundColor: colors.badSoft,
    borderWidth: 1,
    borderColor: 'rgba(225, 29, 72, 0.28)',
  },
  dangerText: {
    fontFamily: fonts.uiBold,
    fontSize: type.button,
    color: colors.bad,
  },
  backFace: {
    backgroundColor: colors.surfaceMute,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
  },
  backText: {
    fontFamily: fonts.uiBold,
    fontSize: type.label,
    color: colors.accentDeep,
  },
})
