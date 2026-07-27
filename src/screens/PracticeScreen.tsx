import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Alert,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import * as Haptics from 'expo-haptics'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import type { RootStackParamList } from '../navigation/types'
import {
  STREAK_TO_LEARNED,
  clearProgress,
  createFreshState,
  deckMasteryPercent,
  learnedCount,
  learningCount,
  loadProgress,
  markCorrect,
  markIncorrect,
  resumeStudyQueue,
  saveProgress,
  type PersistedProgress,
} from '../lib/progress'
import { getTrackReverse, saveSession } from '../lib/session'
import { speakSpanish, stopSpeaking } from '../lib/speak'
import { flushStorage, pullKey } from '../lib/storage'
import { recordCardReviewed } from '../lib/streak'
import { shareProgress } from '../lib/share'
import { FLASH_TRACKS, getFlashDeck, type FlashTrackId } from '../lib/tracks'
import { colors, decks, liftHero, radius, space, type DeckId } from '../theme/tokens'
import { fonts } from '../theme/typography'
import { DirectionToggle } from '../components/DirectionToggle'
import { CardExplain } from '../components/CardExplain'
import { Atmosphere } from '../components/Atmosphere'
import { PressDepth } from '../components/PressDepth'
import {
  VerdictFlash,
  type Verdict,
} from '../components/VerdictFlash'

type Phase = 'pick' | 'study' | 'deckDone'

type Props = NativeStackScreenProps<RootStackParamList, 'Practice'>

const DECK_ORDER = Object.keys(decks) as DeckId[]

function readDeckProgress(id: FlashTrackId): PersistedProgress {
  const d = getFlashDeck(id)
  const key = FLASH_TRACKS[id].storageKey
  return loadProgress(d, key) ?? createFreshState(d, true)
}

export function PracticeScreen({ navigation, route }: Props) {
  const initialDeck = route.params?.deck
  const insets = useSafeAreaInsets()
  const [deckId, setDeckId] = useState<FlashTrackId>(
    initialDeck ?? 'foundations',
  )
  const [phase, setPhase] = useState<Phase>(initialDeck ? 'study' : 'pick')
  const [reverse, setReverse] = useState(
    () => route.params?.reverse ?? getTrackReverse(initialDeck ?? 'foundations'),
  )
  const [flipped, setFlipped] = useState(() => Boolean(route.params?.reveal))
  const [busy, setBusy] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [verdict, setVerdict] = useState<Verdict>(null)
  const flipAnim = useRef(
    new Animated.Value(route.params?.reveal ? 1 : 0),
  ).current
  const pendingFinish = useRef<PersistedProgress | null>(null)

  useEffect(() => {
    if (route.params?.reverse != null) {
      setReverse(route.params.reverse)
    }
  }, [route.params?.reverse])

  useEffect(() => {
    if (route.params?.reveal) {
      setFlipped(true)
      flipAnim.setValue(1)
    }
  }, [route.params?.reveal, flipAnim])

  const def = FLASH_TRACKS[deckId]
  const deck = useMemo(() => getFlashDeck(deckId), [deckId])
  const meta = decks[deckId]

  const [progress, setProgress] = useState<PersistedProgress>(() =>
    readDeckProgress(initialDeck ?? 'foundations'),
  )

  const mastery = deckMasteryPercent(deck, progress.byId)
  const learned = learnedCount(deck, progress.byId)
  const learningLeft = learningCount(deck, progress.byId)
  const currentId = progress.queue[progress.index]
  const current = deck.find((c) => c.id === currentId)
  const streak =
    currentId != null ? (progress.byId[String(currentId)]?.streak ?? 0) : 0

  const persist = useCallback(
    (next: PersistedProgress) => {
      setProgress(next)
      saveProgress(next, def.storageKey, deck)
      void flushStorage()
    },
    [deck, def.storageKey],
  )

  const beginSession = useCallback(
    async (id: FlashTrackId, existing?: PersistedProgress) => {
      const nextDeck = getFlashDeck(id)
      const key = FLASH_TRACKS[id].storageKey
      // Re-read disk so we never overwrite real history with a blank deck.
      await pullKey(key)
      const loaded = loadProgress(nextDeck, key)
      const base = existing ?? loaded ?? createFreshState(nextDeck, true)
      const left = learningCount(nextDeck, base.byId)

      setDeckId(id)
      saveSession({ lastTrack: id })

      if (left === 0) {
        setProgress(base)
        if (loaded || existing) saveProgress(base, key, nextDeck)
        setPhase('deckDone')
        setFlipped(false)
        void flushStorage()
        return
      }

      const { queue, index } = resumeStudyQueue(base, nextDeck, true)
      const next = { ...base, queue, index }
      setProgress(next)
      saveProgress(next, key, nextDeck)
      setFlipped(false)
      setPhase('study')
      void flushStorage()
    },
    [],
  )

  useEffect(() => {
    if (initialDeck) void beginSession(initialDeck)
  }, [beginSession, initialDeck])

  useFocusEffect(
    useCallback(() => {
      void pullKey(FLASH_TRACKS[deckId].storageKey).then(() => {
        const latest = readDeckProgress(deckId)
        setProgress((prev) => (phase === 'study' ? prev : latest))
      })
      return () => {
        void flushStorage()
      }
    }, [deckId, phase]),
  )

  const onBack = () => {
    stopSpeaking()
    setSpeaking(false)
    saveProgress(progress, def.storageKey, deck)
    saveSession({ lastTrack: deckId })
    void flushStorage().finally(() => navigation.goBack())
  }

  const selectDeck = (id: FlashTrackId) => {
    stopSpeaking()
    setSpeaking(false)
    saveProgress(progress, def.storageKey, deck)
    void flushStorage()
    setReverse(getTrackReverse(id))
    void beginSession(id)
  }

  const flip = () => {
    if (!current) return
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    const next = !flipped
    Animated.sequence([
      Animated.timing(flipAnim, {
        toValue: 1,
        duration: 110,
        useNativeDriver: true,
      }),
      Animated.timing(flipAnim, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }),
    ]).start()
    setTimeout(() => {
      setFlipped(next)
      if (!next || speaking) {
        stopSpeaking()
        setSpeaking(false)
      }
    }, 110)
  }

  const listen = () => {
    if (!current) return
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    const spanish = reverse ? current.front : current.back
    setSpeaking(true)
    speakSpanish(current.speak ?? spanish, {
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
    })
  }

  const finishCard = (next: PersistedProgress) => {
    recordCardReviewed(1)
    persist(next)
    setFlipped(false)
    setBusy(false)
    setVerdict(null)
    pendingFinish.current = null

    if (next.queue.length === 0) {
      setPhase('deckDone')
    }
  }

  const playVerdict = (kind: 'good' | 'miss', next: PersistedProgress) => {
    setBusy(true)
    setVerdict(kind)
    pendingFinish.current = next
    setTimeout(() => {
      const pending = pendingFinish.current
      if (pending) finishCard(pending)
    }, 520)
  }

  const onGotIt = () => {
    if (!current || !flipped || busy) return
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playVerdict('good', markCorrect(deck, progress, current.id))
  }

  const onMissed = () => {
    if (!current || !flipped || busy) return
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    playVerdict('miss', markIncorrect(deck, progress, current.id))
  }

  const resetDeck = () => {
    Alert.alert(
      'Reset this deck?',
      `Clears all progress for ${meta.label}. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            clearProgress(def.storageKey)
            const fresh = createFreshState(deck, true)
            setProgress(fresh)
            saveProgress(fresh, def.storageKey, deck)
            void flushStorage()
            void beginSession(deckId, fresh)
          },
        },
      ],
    )
  }

  const prompt = current
    ? reverse
      ? current.back
      : current.front
    : ''
  const answer = current
    ? reverse
      ? current.front
      : current.back
    : ''

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <Atmosphere tone="practice" />

      <View style={styles.topBar}>
        <Pressable onPress={onBack} hitSlop={12}>
          <Text style={styles.backText}>← Home</Text>
        </Pressable>
        <Text style={styles.topTitle}>Practice</Text>
        <Pressable onPress={resetDeck} hitSlop={12}>
          <Text style={styles.resetText}>Reset</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipScroll}
      >
        {DECK_ORDER.map((id) => {
          const active = id === deckId
          const tint = decks[id].tint
          return (
            <Pressable
              key={id}
              onPress={() => selectDeck(id)}
              style={[
                styles.chip,
                active && {
                  backgroundColor: tint,
                  borderColor: tint,
                },
              ]}
            >
              <Text style={[styles.chipText, active && styles.chipTextOn]}>
                {decks[id].label}
              </Text>
            </Pressable>
          )
        })}
      </ScrollView>

      {phase === 'pick' && (
        <View style={styles.panel}>
          <Text style={styles.heroTitle}>Pick a deck</Text>
          <Text style={styles.blurb}>
            Study the full deck like on the website. Progress is saved until you
            hit Reset.
          </Text>
          <Pressable
            style={styles.primary}
            onPress={() => void beginSession(deckId)}
          >
            <Text style={styles.primaryText}>Start {meta.label}</Text>
          </Pressable>
        </View>
      )}

      {phase === 'study' && current && (
        <View style={styles.panel}>
          <View style={styles.studyTop}>
            <View style={styles.metaRow}>
              <Text style={styles.metaStrong}>{meta.label}</Text>
              <Text style={styles.metaMuted}>
                {learningLeft} left · {mastery}%
              </Text>
            </View>

            <DirectionToggle
              reverse={reverse}
              onChange={(on) => {
                setReverse(on)
                saveSession({ reverseByTrack: { [deckId]: on } })
                setFlipped(false)
              }}
            />

            <PressDepth
              onPress={flip}
              depth={0.028}
              haptic="none"
              style={styles.cardPress}
            >
              <Animated.View
                style={[
                  styles.card,
                  {
                    borderColor: meta.tint,
                    transform: [
                      {
                        scale: flipAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 0.94],
                        }),
                      },
                      {
                        translateY: flipAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, 8],
                        }),
                      },
                      {
                        rotate: flipAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0deg', '-2.5deg'],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View
                  style={[styles.cardAccent, { backgroundColor: meta.tint }]}
                />
                <View style={styles.cardSheen} />
                <Text style={styles.cardLabel}>
                  {flipped
                    ? reverse
                      ? 'English'
                      : 'Español'
                    : reverse
                      ? 'Español'
                      : 'English'}
                </Text>
                <Text style={styles.cardText}>
                  {flipped ? answer : prompt}
                </Text>
                {!flipped ? (
                  <Text style={styles.hint}>Tap to reveal</Text>
                ) : (
                  <Text style={styles.streak}>
                    {streak}/{STREAK_TO_LEARNED}
                  </Text>
                )}
                <VerdictFlash verdict={verdict} />
              </Animated.View>
            </PressDepth>

            {flipped && current ? (
              <CardExplain
                visible
                tip={current.tip}
                front={current.front}
                back={current.back}
                exampleEs={current.exampleEs}
                exampleEn={current.exampleEn}
              />
            ) : null}
          </View>

          <View style={styles.bottomBar}>
            <Pressable
              onPress={listen}
              hitSlop={8}
              accessibilityLabel={speaking ? 'Stop listening' : 'Listen'}
              style={styles.listenHit}
            >
              <Text
                style={[styles.listenLink, speaking && styles.listenLinkStop]}
              >
                {speaking ? 'Stop' : 'Listen'}
              </Text>
            </Pressable>
            <PressDepth
              style={[styles.missed, (!flipped || busy) && styles.disabled]}
              onPress={onMissed}
              disabled={!flipped || busy}
              haptic="selection"
              accessibilityLabel="Missed"
            >
              <Text style={styles.missedText}>Missed</Text>
            </PressDepth>
            <PressDepth
              style={[styles.gotIt, (!flipped || busy) && styles.disabled]}
              onPress={onGotIt}
              disabled={!flipped || busy}
              haptic="medium"
              accessibilityLabel="Got it"
            >
              <Text style={styles.gotItText}>Got it</Text>
            </PressDepth>
          </View>
        </View>
      )}

      {phase === 'deckDone' && (
        <View style={styles.panel}>
          <Text style={styles.heroTitle}>{meta.label} cleared</Text>
          <Text style={styles.blurb}>
            {learned} of {deck.length} cards learned. Progress stays saved —
            Reset only if you want to start this deck over.
          </Text>
          <Pressable
            style={styles.primary}
            onPress={() => {
              void shareProgress({
                overall: mastery,
                deckLabel: meta.label,
              })
            }}
          >
            <Text style={styles.primaryText}>Share</Text>
          </Pressable>
          <Pressable style={styles.secondary} onPress={onBack}>
            <Text style={styles.secondaryText}>Back home</Text>
          </Pressable>
          <Pressable style={styles.secondary} onPress={resetDeck}>
            <Text style={styles.secondaryText}>Reset this deck</Text>
          </Pressable>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: space.lg, paddingBottom: 28 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  backText: {
    fontFamily: fonts.uiBold,
    color: colors.accentDeep,
    fontSize: 16,
  },
  resetText: {
    fontFamily: fonts.uiBold,
    color: colors.bad,
    fontSize: 15,
  },
  topTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  chipScroll: { flexGrow: 0, marginBottom: 16 },
  chips: { gap: 8, paddingRight: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMute,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipText: {
    fontFamily: fonts.uiBold,
    fontSize: 14,
    color: colors.ink,
  },
  chipTextOn: { color: colors.onAccent },
  panel: { flex: 1, justifyContent: 'space-between', gap: 12 },
  studyTop: { flex: 1, gap: 12, minHeight: 0 },
  heroTitle: {
    fontFamily: fonts.display,
    fontSize: 30,
    color: colors.ink,
    letterSpacing: -0.6,
  },
  blurb: {
    fontFamily: fonts.ui,
    color: colors.inkMuted,
    fontSize: 16,
    lineHeight: 24,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  metaStrong: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.ink,
    letterSpacing: -0.4,
  },
  metaMuted: {
    fontFamily: fonts.uiBold,
    color: colors.inkMuted,
    fontSize: 13,
  },
  cardPress: { flex: 1, minHeight: 180 },
  card: {
    flex: 1,
    minHeight: 180,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.95)',
    padding: 28,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    ...liftHero,
  },
  cardAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
  },
  cardSheen: {
    position: 'absolute',
    top: 5,
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  cardLabel: {
    fontFamily: fonts.uiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.inkMuted,
    marginBottom: 12,
  },
  cardText: {
    fontFamily: fonts.display,
    fontSize: 32,
    color: colors.ink,
    textAlign: 'center',
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  hint: {
    marginTop: 20,
    fontFamily: fonts.ui,
    color: colors.inkMuted,
  },
  streak: {
    marginTop: 18,
    fontFamily: fonts.uiBold,
    color: colors.accentDeep,
    fontSize: 13,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
    paddingTop: 4,
  },
  listenHit: {
    justifyContent: 'center',
    paddingHorizontal: 2,
    minWidth: 52,
  },
  listenLink: {
    fontFamily: fonts.uiBold,
    color: colors.accentDeep,
    fontSize: 15,
  },
  listenLinkStop: {
    color: colors.bad,
  },
  gotIt: {
    flex: 1.45,
    minHeight: 54,
    backgroundColor: colors.mint,
    borderRadius: radius.md,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
    ...liftHero,
  },
  gotItText: {
    fontFamily: fonts.uiBold,
    color: colors.onAccent,
    fontSize: 16,
    textAlign: 'center',
  },
  missed: {
    flex: 1,
    minHeight: 54,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  missedText: {
    fontFamily: fonts.uiBold,
    color: colors.inkMuted,
    fontSize: 15,
    textAlign: 'center',
  },
  disabled: { opacity: 0.45 },
  primary: {
    backgroundColor: colors.coral,
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: 'center',
    ...liftHero,
  },
  primaryText: {
    fontFamily: fonts.uiBold,
    color: colors.onAccent,
    fontSize: 17,
  },
  secondary: {
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: colors.surfaceMute,
    borderWidth: 1,
    borderColor: colors.line,
  },
  secondaryText: {
    fontFamily: fonts.uiBold,
    color: colors.ink,
  },
})
