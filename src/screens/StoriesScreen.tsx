import { useCallback, useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { stories } from '../data/stories'
import { loadStoryProgress } from '../lib/storyProgress'
import { colors, radius, space } from '../theme/tokens'
import { fonts } from '../theme/typography'
import { Atmosphere } from '../components/Atmosphere'
import { PressDepth } from '../components/PressDepth'
import type { RootStackParamList } from '../navigation/types'

type Props = NativeStackScreenProps<RootStackParamList, 'Stories'>

export function StoriesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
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
    <View style={styles.root}>
      <Atmosphere tone="story" />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← Home</Text>
        </Pressable>
        <Text style={styles.title}>Stories</Text>
        <Text style={styles.progress}>
          {doneCount}/{list.length} nights
        </Text>

        <View style={styles.list}>
          {list.map((story) => {
            const done = doneIds.has(story.id)
            return (
              <PressDepth
                key={story.id}
                style={[styles.row, done && styles.rowDone]}
                depth={0.025}
                haptic="selection"
                onPress={() =>
                  navigation.navigate('Story', { storyId: story.id })
                }
              >
                <Text style={[styles.nightNum, done && styles.nightNumDone]}>
                  {story.night}
                </Text>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {story.title}
                </Text>
              </PressDepth>
            )
          })}
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: space.xl,
    gap: 8,
  },
  back: { alignSelf: 'flex-start', marginBottom: 8 },
  backText: {
    fontFamily: fonts.uiBold,
    color: colors.accentDeep,
    fontSize: 16,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    color: colors.ink,
    letterSpacing: -0.8,
  },
  progress: {
    fontFamily: fonts.uiBold,
    color: colors.inkMuted,
    fontSize: 14,
    marginBottom: 16,
  },
  list: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surfaceMute,
    borderRadius: radius.md,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  rowDone: {
    backgroundColor: colors.mintSoft,
  },
  nightNum: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.mintDeep,
    width: 28,
  },
  nightNumDone: {
    color: colors.mint,
  },
  cardTitle: {
    flex: 1,
    fontFamily: fonts.uiBold,
    color: colors.ink,
    fontSize: 16,
  },
})
