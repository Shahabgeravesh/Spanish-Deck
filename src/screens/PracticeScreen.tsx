import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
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
import { recordCardReviewed, loadStreak, DAILY_GOAL } from '../lib/streak'
import { shareProgress } from '../lib/share'
import { FLASH_TRACKS, getFlashDeck, type FlashTrackId } from '../lib/tracks'
import { colors, decks, SESSION_SIZE, type DeckId } from '../theme/tokens'
import { DirectionToggle } from '../components/DirectionToggle'
import { CardExplain } from '../components/CardExplain'

type Phase = 'pick' | 'study' | 'sessionDone' | 'deckDone'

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
  const [reverse, setReverse] = useState(() =>
    getTrackReverse(initialDeck ?? 'foundations'),
  )
  const [flipped, setFlipped] = useState(false)
  const [busy, setBusy] = useState(false)
  const [sessionLeft, setSessionLeft] = useState(SESSION_SIZE)
  const [sessionAnswered, setSessionAnswered] = useState(0)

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
      setSessionLeft(Math.min(SESSION_SIZE, left))
      setSessionAnswered(0)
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
    saveProgress(progress, def.storageKey, deck)
    saveSession({ lastTrack: deckId })
    void flushStorage().finally(() => navigation.goBack())
  }

  const selectDeck = (id: FlashTrackId) => {
    stopSpeaking()
    saveProgress(progress, def.storageKey, deck)
    void flushStorage()
    setReverse(getTrackReverse(id))
    void beginSession(id)
  }

  const flip = () => {
    if (!current) return
    setFlipped(!flipped)
    if (flipped) stopSpeaking()
  }

  const listen = () => {
    if (!current) return
    const spanish = reverse ? current.front : current.back
    speakSpanish(current.speak ?? spanish)
  }

  const finishCard = (next: PersistedProgress) => {
    const answered = sessionAnswered + 1
    const remaining = sessionLeft - 1
    setSessionAnswered(answered)
    setSessionLeft(remaining)
    recordCardReviewed(1)
    persist(next)
    setFlipped(false)
    setBusy(false)

    if (next.queue.length === 0) {
      setPhase('deckDone')
      return
    }
    if (remaining <= 0) {
      setPhase('sessionDone')
    }
  }

  const onGotIt = () => {
    if (!current || !flipped || busy) return
    setBusy(true)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    const next = markCorrect(deck, progress, current.id)
    setTimeout(() => finishCard(next), 220)
  }

  const onMissed = () => {
    if (!current || !flipped || busy) return
    setBusy(true)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    const next = markIncorrect(deck, progress, current.id)
    setTimeout(() => finishCard(next), 220)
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

  const sessionTotal = sessionAnswered + sessionLeft

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <LinearGradient
        colors={['#E0F2FE', '#F0F9FF', '#F8FAFC']}
        style={StyleSheet.absoluteFill}
      />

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
                active && { backgroundColor: tint, borderColor: tint },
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
            Short sessions of {SESSION_SIZE} cards. Your progress is saved until
            you hit Reset.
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
          <View style={styles.metaRow}>
            <Text style={styles.metaStrong}>{meta.label}</Text>
            <Text style={styles.metaMuted}>
              {sessionAnswered}/{sessionTotal || SESSION_SIZE} · {mastery}%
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

          <Pressable
            style={[styles.card, { borderColor: meta.tint }]}
            onPress={flip}
          >
            <Text style={styles.cardLabel}>
              {flipped
                ? reverse
                  ? 'English'
                  : 'Español'
                : reverse
                  ? 'Español'
                  : 'English'}
            </Text>
            <Text style={styles.cardText}>{flipped ? answer : prompt}</Text>
            {!flipped ? (
              <Text style={styles.hint}>Tap to reveal</Text>
            ) : (
              <Text style={styles.streak}>
                Streak {streak}/{STREAK_TO_LEARNED}
              </Text>
            )}
          </Pressable>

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

          <Pressable style={styles.listenBtn} onPress={listen}>
            <Text style={styles.listenText}>Listen</Text>
          </Pressable>

          <View style={styles.actions}>
            <Pressable
              style={[styles.gotIt, (!flipped || busy) && styles.disabled]}
              onPress={onGotIt}
              disabled={!flipped || busy}
              accessibilityLabel="Got it"
            >
              <Text style={styles.gotItText}>✓ Got it</Text>
            </Pressable>
            <Pressable
              style={[styles.missed, (!flipped || busy) && styles.disabled]}
              onPress={onMissed}
              disabled={!flipped || busy}
              accessibilityLabel="Missed"
            >
              <Text style={styles.missedText}>Missed</Text>
            </Pressable>
          </View>
        </View>
      )}

      {phase === 'sessionDone' && (() => {
        const s = loadStreak()
        return (
          <View style={styles.panel}>
            <Text style={styles.heroTitle}>Session locked in</Text>
            <Text style={styles.blurb}>
              {sessionAnswered} cards in {meta.label}. Streak {s.streak} · today{' '}
              {s.cardsToday}/{DAILY_GOAL}. Progress is saved.
            </Text>
            <Pressable
              style={styles.primary}
              onPress={() => {
                void shareProgress({
                  streak: s,
                  overall: mastery,
                  cardsThisSession: sessionAnswered,
                  deckLabel: meta.label,
                })
              }}
            >
              <Text style={styles.primaryText}>Share this win</Text>
            </Pressable>
            <Pressable
              style={styles.secondary}
              onPress={() => void beginSession(deckId)}
            >
              <Text style={styles.secondaryText}>Another {SESSION_SIZE}</Text>
            </Pressable>
            <Pressable style={styles.secondary} onPress={onBack}>
              <Text style={styles.secondaryText}>Done for now</Text>
            </Pressable>
          </View>
        )
      })()}

      {phase === 'deckDone' && (
        <View style={styles.panel}>
          <Text style={styles.heroTitle}>{meta.label} cleared</Text>
          <Text style={styles.blurb}>
            {learned} of {deck.length} cards learned. Progress stays saved —
            Reset only if you want to start this deck over.
          </Text>
          <Pressable style={styles.primary} onPress={onBack}>
            <Text style={styles.primaryText}>Back home</Text>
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
  root: { flex: 1, paddingHorizontal: 16, paddingBottom: 24 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  backText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.accentDeep,
    fontSize: 16,
  },
  resetText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.bad,
    fontSize: 15,
  },
  topTitle: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 18,
    color: colors.ink,
  },
  chipScroll: { flexGrow: 0, marginBottom: 12 },
  chips: { gap: 8, paddingRight: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  chipText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 14,
    color: colors.ink,
  },
  chipTextOn: { color: '#0C4A6E' },
  panel: { gap: 12, flex: 1 },
  heroTitle: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 28,
    color: colors.ink,
  },
  blurb: {
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
    fontSize: 16,
    lineHeight: 23,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  metaStrong: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 22,
    color: colors.ink,
  },
  metaMuted: {
    fontFamily: 'DMSans_700Bold',
    color: colors.inkMuted,
    fontSize: 13,
  },
  card: {
    flex: 1,
    minHeight: 240,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 2.5,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0369A1',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  cardLabel: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.inkMuted,
    marginBottom: 10,
  },
  cardText: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 30,
    color: colors.ink,
    textAlign: 'center',
    lineHeight: 38,
  },
  hint: {
    marginTop: 18,
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
  },
  streak: {
    marginTop: 16,
    fontFamily: 'DMSans_700Bold',
    color: colors.accentDeep,
    fontSize: 13,
  },
  tip: {
    fontFamily: 'DMSans_500Medium',
    backgroundColor: colors.accentSoft,
    color: colors.accentDeep,
    padding: 12,
    borderRadius: 12,
    overflow: 'hidden',
    lineHeight: 20,
  },
  listenBtn: {
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: colors.line,
  },
  listenText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.accentDeep,
    fontSize: 15,
  },
  actions: { flexDirection: 'row', gap: 10 },
  gotIt: {
    flex: 1.45,
    backgroundColor: colors.good,
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: 'center',
  },
  gotItText: {
    fontFamily: 'DMSans_700Bold',
    color: '#fff',
    fontSize: 17,
  },
  missed: {
    flex: 1,
    backgroundColor: colors.badSoft,
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: 'center',
  },
  missedText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.bad,
    fontSize: 16,
  },
  disabled: { opacity: 0.4 },
  primary: {
    backgroundColor: colors.accentDeep,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryText: {
    fontFamily: 'DMSans_700Bold',
    color: '#fff',
    fontSize: 17,
  },
  secondary: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: colors.line,
  },
  secondaryText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.ink,
  },
})
