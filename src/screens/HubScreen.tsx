import { LinearGradient } from 'expo-linear-gradient'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  createFreshState,
  deckMasteryPercent,
  learningCount,
  loadProgress,
} from '../lib/progress'
import { loadSession } from '../lib/session'
import { FLASH_TRACKS, getFlashDeck, type FlashTrackId } from '../lib/tracks'
import { examMasteryPercent, loadExamProgress } from '../lib/examProgress'
import { colors, decks, modes, type ModeId } from '../theme/tokens'

type Props = {
  onContinue: (deckId: FlashTrackId) => void
  onOpenMode: (mode: ModeId) => void
}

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
  // Weakest deck that still has cards to learn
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

export function HubScreen({ onContinue, onOpenMode }: Props) {
  const insets = useSafeAreaInsets()
  const continueId = pickContinueDeck()
  const continueMeta = decks[continueId]
  const stats = deckStats(continueId)

  const flashIds = Object.keys(FLASH_TRACKS) as FlashTrackId[]
  const overall = Math.round(
    flashIds.reduce((sum, id) => sum + deckStats(id).mastery, 0) /
      flashIds.length,
  )
  const examPct = examMasteryPercent(loadExamProgress())

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12 }]}>
      <LinearGradient
        colors={['#7DD3FC', '#E0F2FE', '#F0F9FF']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.hero}>
        <Text style={styles.brand}>Habla</Text>
        <Text style={styles.tagline}>Learn Spanish in short, focused bursts.</Text>
        <View style={styles.progressRow}>
          <Text style={styles.progressLabel}>Overall</Text>
          <Text style={styles.progressPct}>{overall}%</Text>
        </View>
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${overall}%` }]} />
        </View>
      </View>

      <Pressable
        style={styles.continue}
        onPress={() => onContinue(continueId)}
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
              ? `${Math.min(12, stats.left)} cards · ${stats.mastery}% mastered`
              : 'Review or pick another deck'}
          </Text>
        </LinearGradient>
      </Pressable>

      <Text style={styles.sectionLabel}>Learn</Text>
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
              onPress={() => onOpenMode(id)}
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

      <Text style={styles.footnote}>One thing at a time. Progress stays on this phone.</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 20, paddingBottom: 28 },
  hero: { marginBottom: 18, gap: 8 },
  brand: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 48,
    color: colors.ink,
    letterSpacing: -1.5,
  },
  tagline: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 17,
    color: colors.inkMuted,
    lineHeight: 24,
    maxWidth: 300,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 8,
  },
  progressLabel: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 13,
    color: colors.inkMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  progressPct: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 22,
    color: colors.ink,
  },
  barTrack: {
    height: 10,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.7)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: colors.accentDeep,
  },
  continue: {
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 22,
    shadowColor: '#0284C7',
    shadowOpacity: 0.25,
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
    backgroundColor: 'rgba(255,255,255,0.88)',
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
    marginTop: 'auto',
    textAlign: 'center',
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
    fontSize: 13,
    paddingTop: 20,
  },
})
