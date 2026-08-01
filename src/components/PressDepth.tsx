import { useRef, type ReactNode } from 'react'
import {
  Animated,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import * as Haptics from 'expo-haptics'

type HapticKind = 'none' | 'light' | 'medium' | 'selection'

type Props = {
  children: ReactNode
  onPress?: () => void
  disabled?: boolean
  /** Layout styles (flex, padding, bg) go here — applied to the sized wrapper. */
  style?: StyleProp<ViewStyle>
  depth?: number
  haptic?: HapticKind
  accessibilityLabel?: string
  accessibilityRole?: 'button' | 'link' | 'none'
}

/**
 * Tactile pressable — scales into depth with a soft spring + haptic.
 * Flex/layout styles apply to the outer wrapper so buttons keep their size.
 */
export function PressDepth({
  children,
  onPress,
  disabled,
  style,
  depth = 0.035,
  haptic = 'light',
  accessibilityLabel,
  accessibilityRole = 'button',
}: Props) {
  const scale = useRef(new Animated.Value(1)).current

  const sink = () => {
    if (disabled) return
    Animated.spring(scale, {
      toValue: 1 - depth,
      useNativeDriver: true,
      friction: 7,
      tension: 320,
    }).start()
    if (haptic === 'light') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    } else if (haptic === 'medium') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    } else if (haptic === 'selection') {
      void Haptics.selectionAsync()
    }
  }

  const rise = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 5,
      tension: 180,
    }).start()
  }

  return (
    <Animated.View
      style={[
        style,
        {
          transform: [{ scale }],
          opacity: disabled ? 0.45 : 1,
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={sink}
        onPressOut={rise}
        disabled={disabled}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole={accessibilityRole}
        style={styles.hit}
      >
        {children}
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  hit: {
    width: '100%',
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'stretch',
  },
})
