import { LinearGradient } from 'expo-linear-gradient'
import * as Haptics from 'expo-haptics'
import { useCallback, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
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
import {
  DAILY_GOAL,
  goalProgress,
  loadStreak,
  type StreakState,
} from '../lib/streak'
import { shareProgress } from '../lib/share'
import { colors, decks, modes, type ModeId } from '../theme/tokens'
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

  const continueId = pickContinueDeck()
  const continueMeta = decks[continueId]
  const stats = deckStats(continueId)

  const flashIds = Object.keys(FLASH_TRACKS) as FlashTrackId[]
  const overall = Math.round(
    flashIds.reduce((sum, id) => sum + deckStats(id).mastery, 0) /
      flashIds.length,
  )
  const examPct = examMasteryPercent(loadExamProgress())
  const goalPct = Math.round(goalProgress(streak) * 100)
  const goalDone = streak.cardsToday >= DAILY_GOAL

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
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <LinearGradient
        colors={['#7DD3FC', '#BAE6FD', '#F0F9FF']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Text style={styles.brand}>Habla</Text>
          <Pressable style={styles.shareBtn} onPress={() => void onShare()}>
            <Text style={styles.shareBtnText}>Share</Text>
          </Pressable>
        </View>
        <Text style={styles.tagline}>Spanish in short, addictive bursts.</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {streak.streak > 0 ? streak.streak : '—'}
            </Text>
            <Text style={styles.statLabel}>Day streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{overall}%</Text>
            <Text style={styles.statLabel}>Mastery</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {streak.cardsToday}/{DAILY_GOAL}
            </Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
        </View>

        <View style={styles.goalBlock}>
          <View style={styles.goalHead}>
            <Text style={styles.goalTitle}>
              {goalDone ? 'Daily goal crushed' : 'Daily goal'}
            </Text>
            <Text style={styles.goalPct}>{goalPct}%</Text>
          </View>
          <View style={styles.goalTrack}>
            <View style={[styles.goalFill, { width: `${goalPct}%` }]} />
          </View>
          <Text style={styles.goalHint}>
            {goalDone
              ? 'Share your streak — then keep the chain alive tomorrow.'
              : `${DAILY_GOAL - streak.cardsToday} cards left to lock today’s streak.`}
          </Text>
        </View>

        <Pressable
          style={styles.continue}
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
            navigation.navigate('Practice', { deck: continueId })
          }}
          accessibilityRole="button"
          accessibilityLabel={`Continue ${continueMeta.label}`}
        >
          <LinearGradient
            colors={['#0EA5E9', '#0284C7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.continueGrad}
          >
            <Text style={styles.continueKicker}>Continue</Text>
            <Text style={styles.continueTitle}>{continueMeta.label}</Text>
            <Text style={styles.continueMeta}>
              {stats.left > 0
                ? `${Math.min(DAILY_GOAL, stats.left)} cards · ${stats.mastery}% mastered`
                : 'Pick a fresh deck or review'}
            </Text>
          </LinearGradient>
        </Pressable>

        <Text style={styles.sectionLabel}>Modes</Text>
        <View style={styles.modes}>
          {(Object.keys(modes) as ModeId[]).map((id) => {
            const m = modes[id]
            const detail =
              id === 'practice'
                ? `${flashIds.length} decks`
                : id === 'exam'
                  ? `${examPct}% best`
                  : '31 nights'
            return (
              <Pressable
                key={id}
                style={styles.mode}
                onPress={() => openMode(id)}
              >
                <View style={[styles.modeDot, { backgroundColor: m.tint }]} />
                <View style={styles.modeCopy}>
                  <Text style={styles.modeTitle}>{m.label}</Text>
                  <Text style={styles.modeBlurb}>{m.blurb}</Text>
                </View>
                <Text style={styles.modeDetail}>{detail}</Text>
              </Pressable>
            )
          })}
        </View>

        <Text style={styles.footnote}>
          Progress is saved on this phone · Reset clears only what you choose
        </Text>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 36 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 44,
    color: colors.ink,
    letterSpacing: -1.4,
  },
  shareBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: colors.line,
  },
  shareBtnText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.accentDeep,
    fontSize: 14,
  },
  tagline: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    color: colors.inkMuted,
    marginTop: 2,
    marginBottom: 18,
  },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(186,230,253,0.85)',
  },
  statValue: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 26,
    color: colors.ink,
  },
  statLabel: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 11,
    color: colors.inkMuted,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  goalBlock: {
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(186,230,253,0.85)',
    gap: 8,
  },
  goalHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  goalTitle: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 15,
    color: colors.ink,
  },
  goalPct: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 18,
    color: colors.accentDeep,
  },
  goalTrack: {
    height: 8,
    borderRadius: 99,
    backgroundColor: colors.accentSoft,
    overflow: 'hidden',
  },
  goalFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: colors.accentDeep,
  },
  goalHint: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: colors.inkMuted,
    lineHeight: 18,
  },
  continue: {
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 22,
    shadowColor: '#0284C7',
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  continueGrad: { padding: 20, gap: 4 },
  continueKicker: {
    fontFamily: 'DMSans_700Bold',
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  continueTitle: {
    fontFamily: 'Fraunces_700Bold',
    color: '#fff',
    fontSize: 28,
  },
  continueMeta: {
    fontFamily: 'DMSans_500Medium',
    color: 'rgba(255,255,255,0.9)',
    fontSize: 15,
  },
  sectionLabel: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.inkMuted,
    marginBottom: 10,
  },
  modes: { gap: 10 },
  mode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(186,230,253,0.8)',
  },
  modeDot: { width: 14, height: 14, borderRadius: 7 },
  modeCopy: { flex: 1, gap: 2 },
  modeTitle: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 20,
    color: colors.ink,
  },
  modeBlurb: {
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
    fontSize: 14,
  },
  modeDetail: {
    fontFamily: 'DMSans_700Bold',
    color: colors.accentDeep,
    fontSize: 13,
  },
  footnote: {
    marginTop: 22,
    textAlign: 'center',
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
    fontSize: 12,
    lineHeight: 18,
  },
})
