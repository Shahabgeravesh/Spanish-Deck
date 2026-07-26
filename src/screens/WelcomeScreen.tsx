import { LinearGradient } from 'expo-linear-gradient'
import * as Haptics from 'expo-haptics'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { markWelcomeSeen } from '../lib/onboard'
import { colors } from '../theme/tokens'
import type { RootStackParamList } from '../navigation/types'

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>

const BEATS = [
  {
    title: '12 cards a day',
    body: 'Short bursts beat marathon cramming. Build a streak you want to keep.',
  },
  {
    title: 'Speak when you want',
    body: 'Tap Listen to hear Spanish — on your schedule, not auto-played.',
  },
  {
    title: 'Stories + exams',
    body: 'Read real nights of Spanish, then prove it without peeking.',
  },
] as const

export function WelcomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()

  const start = () => {
    markWelcomeSeen()
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    navigation.replace('Home')
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24 }]}>
      <LinearGradient
        colors={['#38BDF8', '#7DD3FC', '#E0F2FE', '#F0F9FF']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Text style={styles.brand}>Habla</Text>
      <Text style={styles.headline}>Spanish that fits in the cracks of your day.</Text>
      <Text style={styles.sub}>
        Flashcards, stories, and quick exams — designed to feel like a premium
        habit, not homework.
      </Text>

      <View style={styles.beats}>
        {BEATS.map((b) => (
          <View key={b.title} style={styles.beat}>
            <Text style={styles.beatTitle}>{b.title}</Text>
            <Text style={styles.beatBody}>{b.body}</Text>
          </View>
        ))}
      </View>

      <Pressable style={styles.cta} onPress={start}>
        <Text style={styles.ctaText}>Start learning</Text>
      </Pressable>
      <Text style={styles.foot}>Free · Progress stays on your phone</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 36,
  },
  brand: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 52,
    color: colors.ink,
    letterSpacing: -1.8,
  },
  headline: {
    marginTop: 10,
    fontFamily: 'Fraunces_700Bold',
    fontSize: 28,
    lineHeight: 34,
    color: colors.ink,
    letterSpacing: -0.6,
    maxWidth: 340,
  },
  sub: {
    marginTop: 12,
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    lineHeight: 24,
    color: colors.inkMuted,
    maxWidth: 340,
  },
  beats: { marginTop: 28, gap: 12, flex: 1 },
  beat: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
  },
  beatTitle: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 18,
    color: colors.ink,
    marginBottom: 4,
  },
  beatBody: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  cta: {
    backgroundColor: colors.ink,
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
  },
  ctaText: {
    fontFamily: 'DMSans_700Bold',
    color: '#fff',
    fontSize: 17,
  },
  foot: {
    marginTop: 14,
    textAlign: 'center',
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
    fontSize: 13,
  },
})
