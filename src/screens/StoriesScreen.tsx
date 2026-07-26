import { useMemo, useState } from 'react'
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { stories, type Story } from '../data/stories'
import { speakSpanish } from '../lib/speak'
import { colors } from '../theme/tokens'

type Props = { onBack: () => void }

export function StoriesScreen({ onBack }: Props) {
  const [active, setActive] = useState<Story | null>(null)
  const [hideEnglish, setHideEnglish] = useState(false)

  const list = useMemo(
    () => [...stories].sort((a, b) => a.night - b.night),
    [],
  )

  if (active) {
    return (
      <ScrollView style={styles.root} contentContainerStyle={styles.content}>
        <Pressable onPress={() => setActive(null)} style={styles.back}>
          <Text style={styles.backText}>← Stories</Text>
        </Pressable>
        <Text style={styles.kicker}>
          Night {active.night} · ~{active.minutes} min
        </Text>
        <Text style={styles.title}>{active.title}</Text>
        <Text style={styles.subtitle}>{active.titleEn}</Text>
        <Text style={styles.blurb}>{active.blurb}</Text>
        <Pressable
          style={styles.secondary}
          onPress={() => setHideEnglish((v) => !v)}
        >
          <Text style={styles.secondaryText}>
            {hideEnglish ? 'Show English' : 'Hide English'}
          </Text>
        </Pressable>
        <Pressable
          style={styles.secondary}
          onPress={() =>
            speakSpanish(active.lines.map((l) => l.es).join('. '))
          }
        >
          <Text style={styles.secondaryText}>Listen to story</Text>
        </Pressable>
        {active.lines.map((line, i) => (
          <View key={i} style={styles.line}>
            <Text style={styles.lineEs}>{line.es}</Text>
            {!hideEnglish && (
              <Text style={styles.lineEn}>{line.en}</Text>
            )}
          </View>
        ))}
      </ScrollView>
    )
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Pressable onPress={onBack} style={styles.back}>
        <Text style={styles.backText}>← All tracks</Text>
      </Pressable>
      <Text style={styles.brand}>Habla</Text>
      <Text style={styles.title}>Stories</Text>
      <Text style={styles.blurb}>
        31 short bilingual nights — same content as the website.
      </Text>
      {list.map((story) => (
        <Pressable
          key={story.id}
          style={styles.card}
          onPress={() => setActive(story)}
        >
          <Text style={styles.cardTitle}>
            Night {story.night} · {story.title}
          </Text>
          <Text style={styles.cardBlurb}>{story.titleEn}</Text>
        </Pressable>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40, gap: 10 },
  back: { alignSelf: 'flex-start' },
  backText: { color: colors.accentDeep, fontWeight: '800', fontSize: 16 },
  brand: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.sky,
  },
  title: { fontSize: 32, fontWeight: '800', color: colors.ink },
  subtitle: { color: colors.inkMuted, fontSize: 16, fontWeight: '600' },
  kicker: { color: colors.inkMuted, fontWeight: '700' },
  blurb: { color: colors.inkMuted, marginBottom: 6, lineHeight: 22 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cardTitle: { fontWeight: '800', color: colors.ink, fontSize: 16 },
  cardBlurb: { color: colors.inkMuted, marginTop: 4 },
  secondary: {
    borderRadius: 12,
    padding: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
  },
  secondaryText: { fontWeight: '700', color: colors.ink },
  line: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 6,
  },
  lineEs: { fontSize: 18, fontWeight: '700', color: colors.ink },
  lineEn: { color: colors.inkMuted, lineHeight: 20 },
})
