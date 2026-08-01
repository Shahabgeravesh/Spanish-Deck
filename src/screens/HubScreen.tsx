import { useCallback, useMemo, useState } from 'react'
import {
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
import { loadStoryProgress } from '../lib/storyProgress'
import { stories } from '../data/stories'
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
  radius,
  space,
} from '../theme/tokens'
import { deckCopy } from '../theme/deckCopy'
import { fonts, type, typeScale } from '../theme/typography'
import { useAppLayout } from '../theme/layout'
import { Atmosphere } from '../components/Atmosphere'
import { PressDepth } from '../components/PressDepth'
import { ProgressMeter } from '../components/ProgressMeter'
import { TrackMark } from '../components/TrackMark'
import { APP_NAME, APP_TAGLINE } from '../theme/brand'
import type { RootStackParamList } from '../navigation/types'

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>

type HubItem =
  | { kind: 'deck'; id: FlashTrackId }
  | { kind: 'stories' }
  | { kind: 'exam' }

function deckStats(id: FlashTrackId) {
  const deck = getFlashDeck(id)
  const key = FLASH_TRACKS[id].storageKey
  const progress = loadProgress(deck, key) ?? createFreshState(deck, false)
  return {
    mastery: deckMasteryPercent(deck, progress.byId),
    left: learningCount(deck, progress.byId),
  }
}

function storiesPct() {
  const done = loadStoryProgress().understoodIds.length
  return Math.round((done / Math.max(1, stories.length)) * 100)
}

const CONTINUE_LABEL: Record<string, string> = {
  foundations: 'Continue Foundations',
  grammar: 'Continue Grammar',
  phrases: 'Continue Requests',
  daily: 'Continue Daily Life',
  verbs: 'Continue Verbs',
  numbers: 'Continue Numbers',
  colors: 'Continue Colors',
  stories: 'Continue Stories',
  exam: 'Continue Exam',
}

const ESSENTIALS: FlashTrackId[] = [
  'foundations',
  'grammar',
  'verbs',
  'numbers',
  'colors',
]
const REAL_LIFE: FlashTrackId[] = ['phrases', 'daily']

export function HubScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const { isTablet, useTwoColumns, contentPad, maxContentWidth } =
    useAppLayout()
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

  const flashIds = Object.keys(FLASH_TRACKS) as FlashTrackId[]
  const examPct = examMasteryPercent(loadExamProgress())
  const storyPct = storiesPct()
  const deckPcts = flashIds.map((id) => deckStats(id).mastery)
  const overall = Math.round(
    ([...deckPcts, storyPct, examPct].reduce((a, b) => a + b, 0) / 9),
  )
  const stillLearning = flashIds.reduce(
    (sum, id) => sum + deckStats(id).left,
    0,
  )

  const last = loadSession().lastTrack ?? null
  const continueTarget = useMemo(() => {
    if (last === 'stories') return { kind: 'stories' as const }
    if (last === 'exam') return { kind: 'exam' as const }
    if (last && last in FLASH_TRACKS) {
      return { kind: 'deck' as const, id: last as FlashTrackId }
    }
    const unfinished = flashIds.find((id) => deckStats(id).left > 0)
    return unfinished
      ? { kind: 'deck' as const, id: unfinished }
      : { kind: 'deck' as const, id: 'foundations' as FlashTrackId }
  }, [last, flashIds])

  const continueLabel =
    (last && CONTINUE_LABEL[last]) ||
    (continueTarget.kind === 'deck'
      ? `Continue ${decks[continueTarget.id].label}`
      : 'Continue learning')

  const continueBlurb =
    continueTarget.kind === 'deck'
      ? deckCopy[continueTarget.id].subtitle
      : continueTarget.kind === 'stories'
        ? '31 short nights — read, listen, and mark understanding'
        : 'Typed answers without peeking — vocabulary, grammar, conjugations'

  const continueName =
    continueTarget.kind === 'deck'
      ? decks[continueTarget.id].label
      : continueTarget.kind === 'stories'
        ? 'Stories'
        : 'Exam'

  const onContinue = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    if (continueTarget.kind === 'stories') navigation.navigate('Stories')
    else if (continueTarget.kind === 'exam') navigation.navigate('Exam')
    else navigation.navigate('Practice', { deck: continueTarget.id })
  }

  const openItem = (item: HubItem) => {
    void Haptics.selectionAsync()
    if (item.kind === 'stories') navigation.navigate('Stories')
    else if (item.kind === 'exam') navigation.navigate('Exam')
    else navigation.navigate('Practice', { deck: item.id })
  }

  const onShare = async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    await shareProgress({ streak, overall })
  }

  const renderDeckCard = (id: FlashTrackId, featured = false) => {
    const meta = decks[id]
    const s = deckStats(id)
    return (
      <PressDepth
        key={id}
        style={[
          styles.card,
          featured && styles.cardFeatured,
          useTwoColumns && !featured && styles.cardHalf,
        ]}
        depth={0.03}
        haptic="selection"
        onPress={() => openItem({ kind: 'deck', id })}
        accessibilityLabel={`${meta.label}, ${s.mastery}% mastered`}
      >
        <TrackMark id={id} tint={meta.tint} size={featured ? 52 : 44} />
        <View style={styles.cardBody}>
          <View style={styles.cardTop}>
            <Text style={styles.cardTitle}>{meta.label}</Text>
            <Text style={[styles.cardPct, { color: meta.tint }]}>
              {s.mastery}%
            </Text>
          </View>
          <Text style={styles.cardBlurb} numberOfLines={2}>
            {deckCopy[id].subtitle}
          </Text>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${s.mastery}%`,
                  backgroundColor: meta.tint,
                },
              ]}
            />
          </View>
        </View>
      </PressDepth>
    )
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + 4 }]}>
      <Atmosphere tone="hub" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingHorizontal: contentPad,
            paddingBottom: insets.bottom + 40,
            maxWidth: maxContentWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Text
            style={[styles.brand, { fontSize: typeScale('brand', isTablet) }]}
          >
            {APP_NAME}
          </Text>
          <Pressable onPress={() => void onShare()} hitSlop={12}>
            <Text style={styles.shareLink}>Share</Text>
          </Pressable>
        </View>
        <Text
          style={[styles.tagline, { fontSize: typeScale('body', isTablet) }]}
        >
          {APP_TAGLINE}
        </Text>
        <Text style={styles.lede}>
          Build vocabulary, master conjugations, read short stories, and test
          what you know — progress stays on this device.
        </Text>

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

        <ProgressMeter
          label="Overall mastery"
          percent={overall}
          detail="Average across all nine tracks"
          tint={colors.accentDeep}
        />

        <PressDepth
          style={styles.continue}
          depth={0.04}
          haptic="medium"
          onPress={onContinue}
          accessibilityLabel={continueLabel}
        >
          <LinearGradient
            colors={[...gradients.continue]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.continueGrad}
          >
            <View style={styles.continueSheen} />
            <Text style={styles.continueKicker}>Continue learning</Text>
            <Text
              style={[
                styles.continueTitle,
                { fontSize: typeScale('page', isTablet) },
              ]}
            >
              {continueName}
            </Text>
            <Text style={styles.continueBlurb}>{continueBlurb}</Text>
            <Text style={styles.continueMeta}>
              {continueTarget.kind === 'deck'
                ? `${deckStats(continueTarget.id).left} cards waiting · ${deckStats(continueTarget.id).mastery}% mastered`
                : continueTarget.kind === 'stories'
                  ? `${storyPct}% of nights understood`
                  : `${examPct}% best exam score`}
            </Text>
          </LinearGradient>
        </PressDepth>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Learn the essentials</Text>
          <Text style={styles.sectionMeta}>
            Core vocabulary, grammar, and forms
          </Text>
          <View style={[styles.grid, useTwoColumns && styles.gridWrap]}>
            {ESSENTIALS.map((id) => renderDeckCard(id))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Use Spanish in real life</Text>
          <Text style={styles.sectionMeta}>
            Phrases for requests and everyday situations
          </Text>
          <View style={[styles.grid, useTwoColumns && styles.gridWrap]}>
            {REAL_LIFE.map((id) => renderDeckCard(id))}
          </View>
        </View>

        <View style={[styles.featureRow, useTwoColumns && styles.featureSplit]}>
          <View style={[styles.section, useTwoColumns && styles.featureCol]}>
            <Text style={styles.sectionTitle}>Build understanding</Text>
            <Text style={styles.sectionMeta}>
              Short stories with listening and line progress
            </Text>
            <PressDepth
              style={[styles.card, styles.cardFeatured]}
              depth={0.03}
              haptic="selection"
              onPress={() => openItem({ kind: 'stories' })}
            >
              <TrackMark id="stories" tint={colors.mint} size={52} />
              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle}>Stories</Text>
                  <Text style={[styles.cardPct, { color: colors.mint }]}>
                    {storyPct}%
                  </Text>
                </View>
                <Text style={styles.cardBlurb}>
                  31 short nights — read, listen, and mark understanding
                </Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${storyPct}%`, backgroundColor: colors.mint },
                    ]}
                  />
                </View>
              </View>
            </PressDepth>
          </View>

          <View style={[styles.section, useTwoColumns && styles.featureCol]}>
            <Text style={styles.sectionTitle}>Test your progress</Text>
            <Text style={styles.sectionMeta}>
              Typed exams without peeking at cards
            </Text>
            <PressDepth
              style={[styles.card, styles.cardFeatured]}
              depth={0.03}
              haptic="selection"
              onPress={() => openItem({ kind: 'exam' })}
            >
              <TrackMark id="exam" tint={colors.coral} size={52} />
              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle}>Exam</Text>
                  <Text style={[styles.cardPct, { color: colors.coral }]}>
                    {examPct}%
                  </Text>
                </View>
                <Text style={styles.cardBlurb}>
                  Test vocabulary, grammar, and conjugations
                </Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${examPct}%`, backgroundColor: colors.coral },
                    ]}
                  />
                </View>
              </View>
            </PressDepth>
          </View>
        </View>

        <Text style={styles.footnote}>Progress saves on this device.</Text>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: {
    paddingTop: 8,
    gap: space.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  brand: {
    fontFamily: fonts.display,
    color: colors.ink,
    letterSpacing: -1.4,
    lineHeight: 44,
    flexShrink: 1,
  },
  shareLink: {
    fontFamily: fonts.uiBold,
    color: colors.coral,
    fontSize: type.label,
    paddingBottom: 8,
    minHeight: 44,
    textAlignVertical: 'center',
  },
  tagline: {
    fontFamily: fonts.uiSemi,
    color: colors.inkSoft,
    marginTop: -4,
  },
  lede: {
    fontFamily: fonts.ui,
    fontSize: type.body,
    color: colors.inkMuted,
    lineHeight: 24,
    marginBottom: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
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
    fontSize: type.meta,
    color: colors.inkMuted,
  },
  continue: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...liftHero,
  },
  continueGrad: {
    width: '100%',
    paddingVertical: 24,
    paddingHorizontal: 22,
    gap: 6,
    minHeight: 128,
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
    fontSize: type.meta,
  },
  continueTitle: {
    fontFamily: fonts.display,
    color: colors.onAccent,
    letterSpacing: -0.8,
  },
  continueBlurb: {
    fontFamily: fonts.ui,
    color: 'rgba(255,255,255,0.92)',
    fontSize: type.label,
    lineHeight: 20,
  },
  continueMeta: {
    fontFamily: fonts.uiSemi,
    color: 'rgba(255,255,255,0.84)',
    fontSize: type.meta,
    marginTop: 2,
  },
  section: {
    gap: 8,
    marginTop: 8,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: type.section,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  sectionMeta: {
    fontFamily: fonts.ui,
    fontSize: type.meta,
    color: colors.inkMuted,
    marginBottom: 4,
  },
  grid: {
    gap: 10,
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    ...lift,
    width: '100%',
  },
  cardHalf: {
    width: '48.5%',
    flexGrow: 1,
  },
  cardFeatured: {
    minHeight: 108,
    padding: 16,
  },
  cardBody: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.ink,
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  cardPct: {
    fontFamily: fonts.uiBold,
    fontSize: type.label,
  },
  cardBlurb: {
    fontFamily: fonts.ui,
    fontSize: type.meta,
    color: colors.inkMuted,
    lineHeight: 18,
  },
  barTrack: {
    marginTop: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.bgWarm,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
  },
  featureRow: {
    gap: 8,
  },
  featureSplit: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  featureCol: {
    flex: 1,
    marginTop: 0,
  },
  footnote: {
    fontFamily: fonts.ui,
    fontSize: type.meta,
    color: colors.inkMuted,
    textAlign: 'center',
    marginTop: 12,
  },
})
