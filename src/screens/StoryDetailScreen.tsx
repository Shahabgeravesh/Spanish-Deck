import { useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { stories } from '../data/stories'
import { speakSpanish } from '../lib/speak'
import {
  loadStoryProgress,
  markStoryUnderstood,
  saveStoryProgress,
} from '../lib/storyProgress'
import { flushStorage } from '../lib/storage'
import { colors } from '../theme/tokens'
import type { RootStackParamList } from '../navigation/types'

type Props = NativeStackScreenProps<RootStackParamList, 'Story'>

export function StoryDetailScreen({ navigation, route }: Props) {
  const [hideEnglish, setHideEnglish] = useState(false)
  const [storyProgress, setStoryProgress] = useState(loadStoryProgress)
  const story = useMemo(
    () => stories.find((s) => s.id === route.params.storyId) ?? null,
    [route.params.storyId],
  )
  const understood =
    story != null && storyProgress.understoodIds.includes(story.id)

  if (!story) {
    return (
      <View style={styles.root}>
        <Pressable onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← Stories</Text>
        </Pressable>
        <Text style={styles.title}>Story not found</Text>
      </View>
    )
  }

  const markDone = () => {
    const next = markStoryUnderstood(storyProgress, story.id)
    setStoryProgress(next)
    saveStoryProgress(next)
    void flushStorage()
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Text style={styles.backText}>← Stories</Text>
      </Pressable>
      <Text style={styles.kicker}>
        Night {story.night} · ~{story.minutes} min
        {understood ? ' · Done' : ''}
      </Text>
      <Text style={styles.title}>{story.title}</Text>
      <Text style={styles.subtitle}>{story.titleEn}</Text>
      <Text style={styles.blurb}>{story.blurb}</Text>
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
        onPress={() => speakSpanish(story.lines.map((l) => l.es).join('. '))}
      >
        <Text style={styles.secondaryText}>Listen to story</Text>
      </Pressable>
      {!understood && (
        <Pressable style={styles.primary} onPress={markDone}>
          <Text style={styles.primaryText}>Got it — save progress</Text>
        </Pressable>
      )}
      {story.lines.map((line, i) => (
        <View key={i} style={styles.line}>
          <Text style={styles.lineEs}>{line.es}</Text>
          {!hideEnglish && <Text style={styles.lineEn}>{line.en}</Text>}
        </View>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40, gap: 10 },
  back: { alignSelf: 'flex-start' },
  backText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.accentDeep,
    fontSize: 16,
  },
  title: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 32,
    color: colors.ink,
  },
  subtitle: {
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
    fontSize: 16,
  },
  kicker: {
    fontFamily: 'DMSans_700Bold',
    color: colors.inkMuted,
  },
  blurb: {
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
    marginBottom: 6,
    lineHeight: 22,
  },
  primary: {
    borderRadius: 12,
    padding: 14,
    backgroundColor: colors.good,
    alignItems: 'center',
  },
  primaryText: {
    fontFamily: 'DMSans_700Bold',
    color: '#fff',
  },
  secondary: {
    borderRadius: 12,
    padding: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
  },
  secondaryText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.ink,
  },
  line: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 6,
  },
  lineEs: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 18,
    color: colors.ink,
  },
  lineEn: {
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
    lineHeight: 20,
  },
})
