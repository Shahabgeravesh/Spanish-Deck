import { useEffect, useRef } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import * as Haptics from 'expo-haptics'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { markWelcomeSeen } from '../lib/onboard'
import {
  colors,
  gradients,
  liftHero,
  radius,
  space,
} from '../theme/tokens'
import { fonts } from '../theme/typography'
import { APP_NAME } from '../theme/brand'
import { Atmosphere } from '../components/Atmosphere'
import { PressDepth } from '../components/PressDepth'
import type { RootStackParamList } from '../navigation/types'

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>

export function WelcomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const brand = useRef(new Animated.Value(0)).current
  const card = useRef(new Animated.Value(0)).current
  const foot = useRef(new Animated.Value(0)).current
  const float = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.stagger(140, [
      Animated.timing(brand, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),
      Animated.spring(card, {
        toValue: 1,
        friction: 7,
        tension: 48,
        useNativeDriver: true,
      }),
      Animated.timing(foot, {
        toValue: 1,
        duration: 520,
        useNativeDriver: true,
      }),
    ]).start()

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 2800,
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 2800,
          useNativeDriver: true,
        }),
      ]),
    )
    loop.start()
    return () => loop.stop()
  }, [brand, card, foot, float])

  const start = () => {
    markWelcomeSeen()
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    navigation.replace('Home')
  }

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Atmosphere tone="welcome" />

      <Animated.View
        style={[
          styles.brandBlock,
          {
            opacity: brand,
            transform: [
              {
                translateY: brand.interpolate({
                  inputRange: [0, 1],
                  outputRange: [16, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.brand}>{APP_NAME}</Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.stage,
          {
            opacity: card,
            transform: [
              {
                translateY: Animated.add(
                  card.interpolate({
                    inputRange: [0, 1],
                    outputRange: [36, 0],
                  }),
                  float.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -10],
                  }),
                ),
              },
              {
                scale: card.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.92, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.heroCard}>
          <LinearGradient
            colors={['#FFFFFF', '#F7FBFF']}
            style={styles.heroCardFace}
          >
            <View style={styles.heroAccent} />
            <Text style={styles.heroLang}>Español</Text>
            <Text style={styles.heroWord}>Buenos días</Text>
            <Text style={styles.heroHint}>Tap to reveal</Text>
          </LinearGradient>
        </View>
        <View style={styles.heroShadow} />
      </Animated.View>

      <Animated.View
        style={[
          styles.footer,
          {
            opacity: foot,
            transform: [
              {
                translateY: foot.interpolate({
                  inputRange: [0, 1],
                  outputRange: [18, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.headline}>Learn Spanish that sticks.</Text>
        <Text style={styles.sub}>
          Flashcards, stories, and exams — practice consistently on your phone.
        </Text>
        <PressDepth
          onPress={start}
          depth={0.045}
          haptic="medium"
          style={styles.ctaWrap}
        >
          <LinearGradient
            colors={[...gradients.cta]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cta}
          >
            <View style={styles.ctaSheen} />
            <Text style={styles.ctaText}>Start learning</Text>
          </LinearGradient>
        </PressDepth>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: space.xl,
  },
  brandBlock: {
    paddingTop: 12,
  },
  brand: {
    fontFamily: fonts.display,
    fontSize: 40,
    color: colors.ink,
    letterSpacing: -1.6,
    lineHeight: 44,
  },
  stage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 8,
  },
  heroCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...liftHero,
    zIndex: 2,
  },
  heroCardFace: {
    minHeight: 240,
    paddingVertical: 36,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.95)',
  },
  heroAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
    backgroundColor: colors.mint,
  },
  heroLang: {
    fontFamily: fonts.uiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.inkMuted,
    marginBottom: 14,
  },
  heroWord: {
    fontFamily: fonts.display,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1,
    color: colors.ink,
    textAlign: 'center',
  },
  heroHint: {
    marginTop: 22,
    fontFamily: fonts.ui,
    fontSize: 14,
    color: colors.inkMuted,
  },
  heroShadow: {
    position: 'absolute',
    bottom: 36,
    width: '72%',
    height: 24,
    borderRadius: 40,
    backgroundColor: 'rgba(20, 52, 71, 0.14)',
    zIndex: 1,
  },
  footer: {
    gap: 10,
    paddingBottom: 4,
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  sub: {
    fontFamily: fonts.ui,
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkMuted,
    marginBottom: 10,
    maxWidth: 320,
  },
  ctaWrap: {
    borderRadius: radius.md,
    overflow: 'hidden',
    ...liftHero,
  },
  cta: {
    width: '100%',
    borderRadius: radius.md,
    paddingVertical: 18,
    alignItems: 'center',
    overflow: 'hidden',
  },
  ctaSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  ctaText: {
    fontFamily: fonts.uiBold,
    color: colors.onAccent,
    fontSize: 17,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
})
