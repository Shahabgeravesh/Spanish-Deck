import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import * as Haptics from 'expo-haptics'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import {
  createFreshState,
  deckMasteryPercent,
  learningCount,
  loadProgress,
} from '../lib/progress'
import { loadSession } from '../lib/session'
import { FLASH_TRACKS, getFlashDeck, type FlashTrackId } from '../lib/tracks'
import { examMasteryPercent, loadExamProgress } from '../lib/examProgress'
import { pullKey } from '../lib/storage'
import { loadStreak, type StreakState } from '../lib/streak'
import { shareProgress } from '../lib/share'
import {
  colors,
  decks,
  gradients,
  lift,
  liftHero,
  liftSoft,
  modes,
  radius,
  space,
  type ModeId,
} from '../theme/tokens'
import { fonts } from '../theme/typography'
import { Atmosphere } from '../components/Atmosphere'
import { PressDepth } from '../components/PressDepth'
import { APP_NAME } from '../theme/brand'
import type { RootStackParamList } from '../navigation/types'

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>

function deckStats(id: FlashTrackId) {
  const deck = getFlashDeck(id)
  const key = FLASH_TRACKS[id].storageKey
  const progress = loadProgress(deck, key) ?? createFreshState(deck, false)
  return {
    mastery: deckMasteryPercent(deck, progress.byId),
    left: learningCount(deck, progress.byId),
  }
}

function pickContinueDeck(): FlashTrackId {
  const last = loadSession().lastTrack as FlashTrackId | undefined
  if (last && last in FLASH_TRACKS) {
    const s = deckStats(last)
    if (s.left > 0) return last
  }
  let best: FlashTrackId = 'foundations'
  let bestScore = 999
  for (const id of Object.keys(FLASH_TRACKS) as FlashTrackId[]) {
    const s = deckStats(id)
    if (s.left === 0) continue
    if (s.mastery < bestScore) {
      bestScore = s.mastery
      best = id
    }
  }
  return best
}

export function HubScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const [streak, setStreak] = useState<StreakState>(() => loadStreak())
  const [, setTick] = useState(0)
  const enter = useRef(new Animated.Value(0)).current
  const modesAnim = useRef(new Animated.Value(0)).current

  useFocusEffect(
    useCallback(() => {
      void Promise.all(
        (Object.keys(FLASH_TRACKS) as FlashTrackId[]).map((id) =>
          pullKey(FLASH_TRACKS[id].storageKey),
        ),
      ).then(() => {
        setStreak(loadStreak())
        setTick((n) => n + 1)
      })
    }, []),
  )

  useEffect(() => {
    Animated.sequence([
      Animated.timing(enter, {
        toValue: 1,
        duration: 480,
        useNativeDriver: true,
      }),
      Animated.timing(modesAnim, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
    ]).start()
  }, [enter, modesAnim])

  const continueId = pickContinueDeck()
  const continueMeta = decks[continueId]
  const stats = deckStats(continueId)

  const flashIds = Object.keys(FLASH_TRACKS) as FlashTrackId[]
  const overall = Math.round(
    flashIds.reduce((sum, id) => sum + deckStats(id).mastery, 0) /
      flashIds.length,
  )
  const examPct = examMasteryPercent(loadExamProgress())
  const stillLearning = flashIds.reduce(
    (sum, id) => sum + deckStats(id).left,
    0,
  )

  const openMode = (mode: ModeId) => {
    if (mode === 'practice') navigation.navigate('Practice')
    else if (mode === 'stories') navigation.navigate('Stories')
    else navigation.navigate('Exam')
  }

  const onShare = async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    await shareProgress({ streak, overall })
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + 4 }]}>
      <Atmosphere tone="hub" />
      <Animated.View
        style={[
          styles.scrollWrap,
          {
            opacity: enter,
            transform: [
              {
                translateY: enter.interpolate({
                  inputRange: [0, 1],
                  outputRange: [12, 0],
                }),
              },
            ],
          },
        ]}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topRow}>
            <Text style={styles.brand}>{APP_NAME}</Text>
            <Pressable onPress={() => void onShare()} hitSlop={12}>
              <Text style={styles.shareLink}>Share</Text>
            </Pressable>
          </View>
          <Text style={styles.tagline}>Spanish practice that feels premium.</Text>

          <View style={styles.statsRow}>
            <View style={styles.statChip}>
              <Text style={[styles.statValue, { color: colors.coral }]}>
                {streak.streak > 0 ? streak.streak : '—'}
              </Text>
              <Text style={styles.statLabel}>Day streak</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={[styles.statValue, { color: colors.accentDeep }]}>
                {overall}%
              </Text>
              <Text style={styles.statLabel}>Mastery</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={[styles.statValue, { color: colors.mint }]}>
                {stillLearning}
              </Text>
              <Text style={styles.statLabel}>Still open</Text>
            </View>
          </View>

          <PressDepth
            style={styles.continue}
            depth={0.04}
            haptic="medium"
            onPress={() =>
              navigation.navigate('Practice', { deck: continueId })
            }
            accessibilityLabel={`Continue practicing ${continueMeta.label}`}
          >
            <LinearGradient
              colors={[...gradients.continue]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.continueGrad}
            >
              <View style={styles.continueSheen} />
              <Text style={styles.continueKicker}>Pick up where you left</Text>
              <Text style={styles.continueTitle}>{continueMeta.label}</Text>
              <Text style={styles.continueMeta}>
                {stats.left > 0
                  ? `${stats.left} cards waiting · ${stats.mastery}% mastered`
                  : 'Open Practice to choose a deck'}
              </Text>
            </LinearGradient>
          </PressDepth>

          <Animated.View
            style={[
              styles.modes,
              {
                opacity: modesAnim,
                transform: [
                  {
                    translateY: modesAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [14, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            {(Object.keys(modes) as ModeId[]).map((id) => {
              const m = modes[id]
              const detail =
                id === 'practice'
                  ? `${flashIds.length} decks`
                  : id === 'exam'
                    ? `${examPct}% best`
                    : '31 nights'
              return (
                <PressDepth
                  key={id}
                  style={[styles.mode, { backgroundColor: colors.surface }]}
                  onPress={() => openMode(id)}
                  depth={0.03}
                  haptic="selection"
                >
                  <View style={styles.modeInner}>
                    <View
                      style={[styles.modeRail, { backgroundColor: m.tint }]}
                    />
                    <View style={styles.modeCopy}>
                      <Text style={styles.modeTitle}>{m.label}</Text>
                      <Text style={styles.modeBlurb}>{m.blurb}</Text>
                    </View>
                    <Text style={[styles.modeDetail, { color: m.tint }]}>
                      {detail}
                    </Text>
                  </View>
                </PressDepth>
              )
            })}
          </Animated.View>
        </ScrollView>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollWrap: { flex: 1 },
  scroll: {
    paddingHorizontal: space.xl,
    paddingBottom: 48,
    paddingTop: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  brand: {
    fontFamily: fonts.display,
    fontSize: 40,
    color: colors.ink,
    letterSpacing: -1.4,
    lineHeight: 44,
    flexShrink: 1,
  },
  shareLink: {
    fontFamily: fonts.uiBold,
    color: colors.coral,
    fontSize: 15,
    paddingBottom: 8,
  },
  tagline: {
    fontFamily: fonts.ui,
    fontSize: 17,
    color: colors.inkSoft,
    marginBottom: space.lg,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: space.lg,
  },
  statChip: {
    flex: 1,
    backgroundColor: colors.surfaceMute,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.9)',
    ...liftSoft,
  },
  statValue: {
    fontFamily: fonts.display,
    fontSize: 24,
    letterSpacing: -0.4,
  },
  statLabel: {
    fontFamily: fonts.uiBold,
    fontSize: 11,
    color: colors.inkMuted,
    letterSpacing: 0.2,
  },
  continue: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    marginBottom: space.xl,
    ...liftHero,
  },
  continueGrad: {
    width: '100%',
    paddingVertical: 28,
    paddingHorizontal: 24,
    gap: 6,
    overflow: 'hidden',
    minHeight: 140,
    justifyContent: 'center',
  },
  continueSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  continueKicker: {
    fontFamily: fonts.uiBold,
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
  },
  continueTitle: {
    fontFamily: fonts.display,
    color: colors.onAccent,
    fontSize: 34,
    letterSpacing: -0.8,
  },
  continueMeta: {
    fontFamily: fonts.ui,
    color: 'rgba(255,255,255,0.92)',
    fontSize: 15,
    marginTop: 2,
  },
  modes: { gap: 12 },
  mode: {
    width: '100%',
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.9)',
    overflow: 'hidden',
    ...lift,
  },
  modeInner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 18,
    paddingRight: 18,
    paddingLeft: 0,
  },
  modeRail: {
    width: 5,
    alignSelf: 'stretch',
    minHeight: 48,
  },
  modeCopy: {
    flex: 1,
    gap: 2,
    paddingLeft: 4,
  },
  modeTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  modeBlurb: {
    fontFamily: fonts.ui,
    fontSize: 13,
    color: colors.inkMuted,
  },
  modeDetail: {
    fontFamily: fonts.uiBold,
    fontSize: 13,
  },
})
