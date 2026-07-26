import { useCallback, useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { stories } from '../data/stories'
import { loadStoryProgress } from '../lib/storyProgress'
import { colors } from '../theme/tokens'
import type { RootStackParamList } from '../navigation/types'

type Props = NativeStackScreenProps<RootStackParamList, 'Stories'>

export function StoriesScreen({ navigation }: Props) {
  const [doneIds, setDoneIds] = useState(
    () => new Set(loadStoryProgress().understoodIds),
  )

  useFocusEffect(
    useCallback(() => {
      setDoneIds(new Set(loadStoryProgress().understoodIds))
    }, []),
  )

  const list = useMemo(
    () => [...stories].sort((a, b) => a.night - b.night),
    [],
  )
  const doneCount = list.filter((s) => doneIds.has(s.id)).length

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Text style={styles.backText}>← Home</Text>
      </Pressable>
      <Text style={styles.title}>Stories</Text>
      <Text style={styles.blurb}>
        One short night at a time — read aloud, then mark Got it. {doneCount}/
        {list.length} done.
      </Text>
      {list.map((story) => {
        const done = doneIds.has(story.id)
        return (
          <Pressable
            key={story.id}
            style={[styles.card, done && styles.cardDone]}
            onPress={() => navigation.navigate('Story', { storyId: story.id })}
          >
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle}>
                Night {story.night} · {story.title}
              </Text>
              {done ? <Text style={styles.doneTag}>Done</Text> : null}
            </View>
            <Text style={styles.cardBlurb}>{story.titleEn}</Text>
          </Pressable>
        )
      })}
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
  blurb: {
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
    marginBottom: 6,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cardDone: {
    borderColor: colors.good,
    backgroundColor: colors.goodSoft,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontFamily: 'DMSans_700Bold',
    color: colors.ink,
    fontSize: 16,
  },
  doneTag: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 11,
    color: colors.good,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardBlurb: {
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
    marginTop: 4,
  },
})
