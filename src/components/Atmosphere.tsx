import { useEffect, useRef } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, gradients } from '../theme/tokens'

type Tone = 'hub' | 'welcome' | 'practice' | 'story' | 'exam'

const TONE_COLORS: Record<Tone, readonly [string, string, ...string[]]> = {
  hub: gradients.hub,
  welcome: gradients.welcome,
  practice: gradients.practice,
  story: gradients.story,
  exam: gradients.exam,
}

/** Soft blobs — only sky / mint / gold / coral, same family every screen. */
const ORB_COLORS: Record<Tone, { a: string; b: string; c: string }> = {
  hub: {
    a: 'rgba(14, 165, 233, 0.42)',
    b: 'rgba(232, 168, 56, 0.38)',
    c: 'rgba(255, 122, 89, 0.28)',
  },
  welcome: {
    a: 'rgba(56, 189, 248, 0.48)',
    b: 'rgba(20, 184, 166, 0.38)',
    c: 'rgba(255, 122, 89, 0.3)',
  },
  practice: {
    a: 'rgba(14, 165, 233, 0.26)',
    b: 'rgba(20, 184, 166, 0.2)',
    c: 'rgba(232, 168, 56, 0.18)',
  },
  story: {
    a: 'rgba(20, 184, 166, 0.36)',
    b: 'rgba(56, 189, 248, 0.28)',
    c: 'rgba(232, 168, 56, 0.24)',
  },
  exam: {
    a: 'rgba(255, 122, 89, 0.32)',
    b: 'rgba(232, 168, 56, 0.28)',
    c: 'rgba(14, 165, 233, 0.22)',
  },
}

type Props = {
  tone?: Tone
  lively?: boolean
}

/** Full-bleed gradient from the shared palette + soft drifting shapes. */
export function Atmosphere({ tone = 'hub', lively = true }: Props) {
  const a = useRef(new Animated.Value(0)).current
  const b = useRef(new Animated.Value(0)).current
  const c = useRef(new Animated.Value(0)).current
  const orbs = ORB_COLORS[tone]

  useEffect(() => {
    if (!lively) return
    const loop = (v: Animated.Value, duration: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(v, {
            toValue: 0,
            duration,
            useNativeDriver: true,
          }),
        ]),
      )
    const loopA = loop(a, 8000)
    const loopB = loop(b, 10500)
    const loopC = loop(c, 12500)
    loopA.start()
    loopB.start()
    loopC.start()
    return () => {
      loopA.stop()
      loopB.stop()
      loopC.stop()
    }
  }, [a, b, c, lively])

  const drift = (
    v: Animated.Value,
    y: [number, number],
    x: [number, number],
    o: [number, number, number],
  ) => ({
    transform: [
      {
        translateY: v.interpolate({
          inputRange: [0, 1],
          outputRange: y,
        }),
      },
      {
        translateX: v.interpolate({
          inputRange: [0, 1],
          outputRange: x,
        }),
      },
    ],
    opacity: v.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: o,
    }),
  })

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={[...TONE_COLORS[tone]]}
        start={{ x: 0.05, y: 0 }}
        end={{ x: 0.95, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {lively ? (
        <>
          <Animated.View
            style={[
              styles.orbA,
              { backgroundColor: orbs.a },
              drift(a, [0, -22], [0, 14], [0.45, 0.7, 0.45]),
            ]}
          />
          <Animated.View
            style={[
              styles.orbB,
              { backgroundColor: orbs.b },
              drift(b, [0, 16], [0, -18], [0.35, 0.6, 0.35]),
            ]}
          />
          <Animated.View
            style={[
              styles.orbC,
              { backgroundColor: orbs.c },
              drift(c, [0, -12], [0, 10], [0.3, 0.55, 0.3]),
            ]}
          />
          <LinearGradient
            colors={['rgba(255,255,255,0)', `${colors.bg}59`]}
            style={StyleSheet.absoluteFill}
          />
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  orbA: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 260,
    height: 260,
    borderRadius: 130,
  },
  orbB: {
    position: 'absolute',
    bottom: 60,
    left: -70,
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  orbC: {
    position: 'absolute',
    top: 320,
    right: -30,
    width: 160,
    height: 160,
    borderRadius: 80,
  },
})
