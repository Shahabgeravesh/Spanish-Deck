import { useEffect, useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { stories } from '../data/stories'
import { speakSpanish, stopSpeaking } from '../lib/speak'
import {
  loadStoryProgress,
  markStoryUnderstood,
  saveStoryProgress,
} from '../lib/storyProgress'
import { flushStorage } from '../lib/storage'
import { colors, radius, space } from '../theme/tokens'
import { fonts } from '../theme/typography'
import { Atmosphere } from '../components/Atmosphere'
import type { RootStackParamList } from '../navigation/types'

type Props = NativeStackScreenProps<RootStackParamList, 'Story'>

export function StoryDetailScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets()
  const [hideEnglish, setHideEnglish] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [storyProgress, setStoryProgress] = useState(loadStoryProgress)
  const story = useMemo(
    () => stories.find((s) => s.id === route.params.storyId) ?? null,
    [route.params.storyId],
  )
  const understood =
    story != null && storyProgress.understoodIds.includes(story.id)

  useEffect(() => {
    return () => {
      stopSpeaking()
    }
  }, [])

  if (!story) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 12 }]}>
        <Atmosphere tone="story" lively={false} />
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

  const toggleListen = () => {
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    const text = story.lines.map((l) => l.es).join('. ')
    setSpeaking(true)
    speakSpanish(text, {
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
    })
  }

  const goBack = () => {
    stopSpeaking()
    setSpeaking(false)
    navigation.goBack()
  }

  return (
    <View style={styles.root}>
      <Atmosphere tone="story" />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={goBack} style={styles.back}>
          <Text style={styles.backText}>← Stories</Text>
        </Pressable>
        <Text style={styles.kicker}>
          Night {story.night} · ~{story.minutes} min
          {understood ? ' · Done' : ''}
        </Text>
        <Text style={styles.title}>{story.title}</Text>
        <Text style={styles.subtitle}>{story.titleEn}</Text>
        <Text style={styles.blurb}>{story.blurb}</Text>

        <View style={styles.toolbar}>
          <Pressable
            style={styles.toolBtn}
            onPress={() => setHideEnglish((v) => !v)}
          >
            <Text style={styles.toolText}>
              {hideEnglish ? 'Show English' : 'Hide English'}
            </Text>
          </Pressable>
          <Pressable
            style={[styles.toolBtn, speaking && styles.stopBtn]}
            onPress={toggleListen}
            accessibilityRole="button"
            accessibilityLabel={
              speaking ? 'Stop listening' : 'Listen to story'
            }
          >
            <Text style={[styles.toolText, speaking && styles.stopText]}>
              {speaking ? 'Stop' : 'Listen'}
            </Text>
          </Pressable>
        </View>

        {!understood && (
          <Pressable style={styles.primary} onPress={markDone}>
            <Text style={styles.primaryText}>Got it — save progress</Text>
          </Pressable>
        )}

        {story.lines.map((line, i) => (
          <View key={i} style={styles.line}>
            <Text style={styles.lineIndex}>{i + 1}</Text>
            <View style={styles.lineBody}>
              <Text style={styles.lineEs}>{line.es}</Text>
              {!hideEnglish && <Text style={styles.lineEn}>{line.en}</Text>}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: space.lg },
  content: { gap: 12 },
  back: { alignSelf: 'flex-start' },
  backText: {
    fontFamily: fonts.uiBold,
    color: colors.accentDeep,
    fontSize: 16,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    color: colors.ink,
    letterSpacing: -0.7,
    lineHeight: 40,
  },
  subtitle: {
    fontFamily: fonts.ui,
    color: colors.inkMuted,
    fontSize: 16,
  },
  kicker: {
    fontFamily: fonts.uiBold,
    color: colors.coral,
    fontSize: 13,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  blurb: {
    fontFamily: fonts.ui,
    color: colors.inkMuted,
    lineHeight: 24,
    fontSize: 15,
  },
  toolbar: {
    flexDirection: 'row',
    gap: 8,
  },
  toolBtn: {
    flex: 1,
    borderRadius: radius.sm,
    paddingVertical: 12,
    backgroundColor: colors.surfaceMute,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
  },
  toolText: {
    fontFamily: fonts.uiBold,
    color: colors.ink,
    fontSize: 14,
  },
  primary: {
    borderRadius: radius.md,
    paddingVertical: 15,
    backgroundColor: colors.mint,
    alignItems: 'center',
  },
  primaryText: {
    fontFamily: fonts.uiBold,
    color: colors.onAccent,
    fontSize: 16,
  },
  stopBtn: {
    backgroundColor: colors.badSoft,
    borderColor: colors.badSoft,
  },
  stopText: {
    color: colors.bad,
  },
  line: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.lineStrong,
  },
  lineIndex: {
    fontFamily: fonts.uiBold,
    fontSize: 12,
    color: colors.inkMuted,
    width: 22,
    paddingTop: 4,
  },
  lineBody: { flex: 1, gap: 6 },
  lineEs: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.ink,
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  lineEn: {
    fontFamily: fonts.ui,
    color: colors.inkMuted,
    lineHeight: 22,
    fontSize: 15,
  },
})
