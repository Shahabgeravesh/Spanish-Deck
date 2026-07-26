import { useCallback, useMemo, useState } from 'react'
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native'
import * as Haptics from 'expo-haptics'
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
import { FLASH_TRACKS, getFlashDeck, type FlashTrackId } from '../lib/tracks'
import { colors } from '../theme/tokens'
import { tracks as trackMeta } from '../theme/tokens'

type Phase = 'start' | 'study' | 'done'

type Props = {
  trackId: FlashTrackId
  onBack: () => void
}

export function StudyScreen({ trackId, onBack }: Props) {
  const meta = trackMeta[trackId]
  const def = FLASH_TRACKS[trackId]
  const deck = useMemo(() => getFlashDeck(trackId), [trackId])

  const [phase, setPhase] = useState<Phase>('start')
  const [reverse, setReverse] = useState(() => getTrackReverse(trackId))
  const [flipped, setFlipped] = useState(false)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<PersistedProgress>(
    () => loadProgress(deck, def.storageKey) ?? createFreshState(deck, true),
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
    },
    [deck, def.storageKey],
  )

  const start = () => {
    if (learningLeft === 0) {
      setPhase('done')
      return
    }
    const { queue, index } = resumeStudyQueue(progress, deck, true)
    persist({ ...progress, queue, index })
    setFlipped(false)
    setPhase('study')
  }

  const flip = () => {
    const next = !flipped
    setFlipped(next)
    if (next && current) {
      const spanish = reverse ? current.front : current.back
      speakSpanish(current.speak ?? spanish)
    } else {
      stopSpeaking()
    }
  }

  const onGotIt = () => {
    if (!current || !flipped || busy) return
    setBusy(true)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    const next = markCorrect(deck, progress, current.id)
    setTimeout(() => {
      persist(next)
      setFlipped(false)
      setBusy(false)
      if (next.queue.length === 0) setPhase('done')
    }, 280)
  }

  const onMissed = () => {
    if (!current || !flipped || busy) return
    setBusy(true)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    const next = markIncorrect(deck, progress, current.id)
    setTimeout(() => {
      persist(next)
      setFlipped(false)
      setBusy(false)
    }, 280)
  }

  const reset = () => {
    clearProgress(def.storageKey)
    const fresh = createFreshState(deck, true)
    persist(fresh)
    setPhase('start')
    setFlipped(false)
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
    <View style={styles.root}>
      <Pressable onPress={onBack} style={styles.back}>
        <Text style={styles.backText}>← All tracks</Text>
      </Pressable>
      <Text style={styles.brand}>Habla</Text>
      <Text style={styles.title}>{meta.label}</Text>

      {phase === 'start' && (
        <View style={styles.panel}>
          <Text style={styles.blurb}>{meta.blurb}</Text>
          <Text style={styles.meta}>
            {learned} / {deck.length} learned · {mastery}% mastery
          </Text>
          <View style={styles.row}>
            <Text style={styles.optionLabel}>Spanish → English</Text>
            <Switch
              value={reverse}
              onValueChange={(on) => {
                setReverse(on)
                saveSession({ reverseByTrack: { [trackId]: on } })
              }}
            />
          </View>
          <Pressable style={styles.primary} onPress={start}>
            <Text style={styles.primaryText}>
              {learned > 0 ? 'Continue studying' : 'Start flashcards'}
            </Text>
          </Pressable>
          {learned > 0 && (
            <Pressable style={styles.secondary} onPress={reset}>
              <Text style={styles.secondaryText}>Reset this track</Text>
            </Pressable>
          )}
        </View>
      )}

      {phase === 'study' && current && (
        <View style={styles.panel}>
          <Text style={styles.counters}>
            {learningLeft} left · streak {streak}/{STREAK_TO_LEARNED} · {mastery}%
          </Text>
          <Pressable style={styles.card} onPress={flip}>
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
            {!flipped && (
              <Text style={styles.hint}>Tap to reveal</Text>
            )}
          </Pressable>
          {flipped && current.tip ? (
            <Text style={styles.tip}>{current.tip}</Text>
          ) : null}
          <View style={styles.actions}>
            <Pressable
              style={[styles.gotIt, (!flipped || busy) && styles.disabled]}
              onPress={onGotIt}
              disabled={!flipped || busy}
              accessibilityLabel="Got it — mark this card correct"
            >
              <Text style={styles.gotItText}>✓ Got it</Text>
            </Pressable>
            <Pressable
              style={[styles.missed, (!flipped || busy) && styles.disabled]}
              onPress={onMissed}
              disabled={!flipped || busy}
              accessibilityLabel="Missed — mark this card incorrect"
            >
              <Text style={styles.missedText}>Missed</Text>
            </Pressable>
          </View>
          <Pressable style={styles.secondary} onPress={flip}>
            <Text style={styles.secondaryText}>
              {flipped ? 'Hide' : 'Reveal'}
            </Text>
          </Pressable>
          <Pressable
            style={styles.secondary}
            onPress={() =>
              speakSpanish(
                current.speak ?? (reverse ? current.front : current.back),
              )
            }
          >
            <Text style={styles.secondaryText}>Listen</Text>
          </Pressable>
        </View>
      )}

      {phase === 'done' && (
        <View style={styles.panel}>
          <Text style={styles.doneTitle}>Section cleared</Text>
          <Text style={styles.blurb}>
            {learned} of {deck.length} cards are learned in {meta.label}.
          </Text>
          <Pressable style={styles.primary} onPress={onBack}>
            <Text style={styles.primaryText}>Back to hub</Text>
          </Pressable>
          <Pressable style={styles.secondary} onPress={start}>
            <Text style={styles.secondaryText}>Practice again</Text>
          </Pressable>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, padding: 20, paddingTop: 56 },
  back: { alignSelf: 'flex-start', marginBottom: 8 },
  backText: { color: colors.accentDeep, fontWeight: '800', fontSize: 16 },
  brand: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.accentDeep,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 12,
  },
  panel: { gap: 12 },
  blurb: { color: colors.inkMuted, fontSize: 16, lineHeight: 22 },
  meta: { color: colors.ink, fontWeight: '700' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  optionLabel: { fontWeight: '700', color: colors.ink },
  primary: {
    backgroundColor: colors.good,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '800', fontSize: 17 },
  secondary: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  secondaryText: { color: colors.ink, fontWeight: '700' },
  counters: { color: colors.inkMuted, fontWeight: '700' },
  card: {
    minHeight: 220,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.inkMuted,
    marginBottom: 10,
  },
  cardText: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center',
  },
  hint: { marginTop: 16, color: colors.inkMuted, fontWeight: '600' },
  tip: {
    backgroundColor: colors.accentSoft,
    color: colors.accentDeep,
    padding: 12,
    borderRadius: 12,
    overflow: 'hidden',
    lineHeight: 20,
  },
  actions: { flexDirection: 'row', gap: 10 },
  gotIt: {
    flex: 1.4,
    backgroundColor: colors.good,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  gotItText: { color: '#fff', fontWeight: '900', fontSize: 17 },
  missed: {
    flex: 1,
    backgroundColor: colors.badSoft,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  missedText: { color: colors.bad, fontWeight: '800', fontSize: 16 },
  disabled: { opacity: 0.4 },
  doneTitle: { fontSize: 26, fontWeight: '800', color: colors.ink },
})
