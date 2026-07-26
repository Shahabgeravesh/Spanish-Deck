import { ScrollView, Pressable, StyleSheet, Text, View } from 'react-native'
import {
  deckMasteryPercent,
  loadProgress,
  createFreshState,
} from '../lib/progress'
import { FLASH_TRACKS, getFlashDeck, type FlashTrackId } from '../lib/tracks'
import { colors, tracks, type TrackId } from '../theme/tokens'
import { stories } from '../data/stories'
import {
  examMasteryPercent,
  loadExamProgress,
} from '../lib/examProgress'

const HUB_ORDER: TrackId[] = [
  'foundations',
  'grammar',
  'phrases',
  'daily',
  'verbs',
  'numbers',
  'colors',
  'stories',
  'exam',
]

type Props = {
  onOpenTrack: (id: TrackId) => void
}

function flashMastery(id: FlashTrackId): number {
  const deck = getFlashDeck(id)
  const key = FLASH_TRACKS[id].storageKey
  const progress = loadProgress(deck, key) ?? createFreshState(deck, false)
  return deckMasteryPercent(deck, progress.byId)
}

function storiesMastery(): number {
  // Lightweight placeholder until full stories progress port
  return Math.min(100, Math.round((0 / stories.length) * 100))
}

export function HubScreen({ onOpenTrack }: Props) {
  const percents = HUB_ORDER.map((id) => {
    if (id === 'stories') return storiesMastery()
    if (id === 'exam') return examMasteryPercent(loadExamProgress())
    return flashMastery(id)
  })
  const overall = Math.round(
    percents.reduce((a, b) => a + b, 0) / Math.max(1, percents.length),
  )

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.brand}>Habla</Text>
      <Text style={styles.title}>Practice Spanish</Text>
      <Text style={styles.lede}>Pick a track and keep going.</Text>
      <View style={styles.overall}>
        <Text style={styles.overallLabel}>Your progress</Text>
        <Text style={styles.overallPct}>{overall}%</Text>
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${overall}%` }]} />
        </View>
      </View>

      {HUB_ORDER.map((id, i) => {
        const meta = tracks[id]
        const pct = percents[i]
        return (
          <Pressable
            key={id}
            style={[styles.card, { borderLeftColor: meta.tint }]}
            onPress={() => onOpenTrack(id)}
          >
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle}>{meta.label}</Text>
              <Text style={styles.cardPct}>{pct}%</Text>
            </View>
            <Text style={styles.cardBlurb}>{meta.blurb}</Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  { width: `${pct}%`, backgroundColor: meta.tint },
                ]}
              />
            </View>
          </Pressable>
        )
      })}

      <Text style={styles.footnote}>
        Progress saves on this device. Web version stays at GitHub Pages.
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingTop: 64, paddingBottom: 40, gap: 12 },
  brand: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.accentDeep,
  },
  title: { fontSize: 34, fontWeight: '800', color: colors.ink },
  lede: { color: colors.inkMuted, fontSize: 16, marginBottom: 4 },
  overall: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 6,
  },
  overallLabel: { fontWeight: '700', color: colors.inkMuted },
  overallPct: { fontSize: 28, fontWeight: '800', color: colors.ink },
  barTrack: {
    height: 8,
    borderRadius: 99,
    backgroundColor: '#F5F5F4',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: colors.accent,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderLeftWidth: 4,
    gap: 6,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  cardTitle: { fontSize: 20, fontWeight: '800', color: colors.ink },
  cardPct: { fontWeight: '800', color: colors.inkMuted },
  cardBlurb: { color: colors.inkMuted, marginBottom: 4 },
  footnote: {
    textAlign: 'center',
    color: colors.inkMuted,
    marginTop: 8,
    fontSize: 13,
  },
})
