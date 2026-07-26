import { useEffect, useRef } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme/tokens'
import { fonts } from '../theme/typography'

export type Verdict = 'good' | 'miss' | null

type Props = {
  verdict: Verdict
}

/** Full-card burst: green ✓ or coral ✕ after Got it / Missed. */
export function VerdictFlash({ verdict }: Props) {
  const scale = useRef(new Animated.Value(0.6)).current
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (!verdict) {
      scale.setValue(0.6)
      opacity.setValue(0)
      return
    }
    scale.setValue(0.55)
    opacity.setValue(0)
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        tension: 140,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 90,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }),
      ]),
    ]).start()
  }, [verdict, scale, opacity])

  if (!verdict) return null

  const good = verdict === 'good'

  return (
    <View pointerEvents="none" style={styles.wrap}>
      <Animated.View
        style={[
          styles.badge,
          good ? styles.badgeGood : styles.badgeMiss,
          { opacity, transform: [{ scale }] },
        ]}
      >
        <Text style={[styles.mark, good ? styles.markGood : styles.markMiss]}>
          {good ? '✓' : '✕'}
        </Text>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeGood: {
    backgroundColor: colors.mint,
  },
  badgeMiss: {
    backgroundColor: colors.coral,
  },
  mark: {
    fontFamily: fonts.uiBold,
    fontSize: 44,
    lineHeight: 50,
    marginTop: -2,
  },
  markGood: {
    color: colors.onAccent,
  },
  markMiss: {
    color: colors.onAccent,
  },
})
