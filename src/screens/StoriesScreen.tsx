import { useCallback, useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { stories } from '../data/stories'
import { loadStoryProgress } from '../lib/storyProgress'
import { saveSession } from '../lib/session'
import { colors, lift, liftSoft, radius, space } from '../theme/tokens'
import { fonts, type, typeScale } from '../theme/typography'
import { useAppLayout } from '../theme/layout'
import { Atmosphere } from '../components/Atmosphere'
import { PressDepth } from '../components/PressDepth'
import { AppButton } from '../components/AppButton'
import { ProgressMeter } from '../components/ProgressMeter'
import { TrackMark } from '../components/TrackMark'
import type { RootStackParamList } from '../navigation/types'

type Props = NativeStackScreenProps<RootStackParamList, 'Stories'>

export function StoriesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const { isTablet, useTwoColumns, contentPad, maxContentWidth } =
    useAppLayout()
  const [doneIds, setDoneIds] = useState(
    () => new Set(loadStoryProgress().understoodIds),
  )

  useFocusEffect(
    useCallback(() => {
      setDoneIds(new Set(loadStoryProgress().understoodIds))
      saveSession({ lastTrack: 'stories' })
    }, []),
  )

  const list = useMemo(
    () => [...stories].sort((a, b) => a.night - b.night),
    [],
  )
  const doneCount = list.filter((s) => doneIds.has(s.id)).length
  const pct = Math.round((doneCount / Math.max(1, list.length)) * 100)
  const featured =
    list.find((s) => !doneIds.has(s.id)) ?? list[list.length - 1]
  const available = list.filter((s) => !doneIds.has(s.id) && s.id !== featured.id)
  const completed = list.filter((s) => doneIds.has(s.id))

  const openStory = (id: string) => {
    navigation.navigate('Story', { storyId: id })
  }

  return (
    <View style={styles.root}>
      <Atmosphere tone="story" />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + 12,
            paddingBottom: insets.bottom + 32,
            paddingHorizontal: contentPad,
            maxWidth: maxContentWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.back}
          hitSlop={12}
        >
          <Text style={styles.backText}>← Home</Text>
        </Pressable>

        <View style={styles.headerRow}>
          <TrackMark id="stories" tint={colors.mint} size={isTablet ? 60 : 52} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text
              style={[styles.title, { fontSize: typeScale('page', isTablet) }]}
            >
              Stories
            </Text>
            <Text style={styles.subtitle}>
              Short nights to build reading and listening
            </Text>
          </View>
        </View>

        <Text style={styles.lede}>
          Read 31 short stories with all six pronouns. Listen anytime, then mark
          what you understand.
        </Text>

        <ProgressMeter
          label="Library progress"
          percent={pct}
          detail={`${doneCount} of ${list.length} nights understood`}
          tint={colors.mint}
        />

        {featured ? (
          <View style={styles.featured}>
            <Text style={styles.featuredKicker}>Tonight’s story</Text>
            <Text
              style={[
                styles.featuredTitle,
                { fontSize: typeScale('section', isTablet) },
              ]}
            >
              {featured.title}
            </Text>
            <Text style={styles.featuredEn}>{featured.titleEn}</Text>
            <Text style={styles.featuredMeta}>
              Night {featured.night} · ~{featured.minutes} min · {featured.tense}
            </Text>
            <AppButton
              label={doneIds.has(featured.id) ? 'Read again' : 'Start reading'}
              onPress={() => openStory(featured.id)}
            />
          </View>
        ) : null}

        {available.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available</Text>
            <View style={[styles.grid, useTwoColumns && styles.gridWrap]}>
              {available.map((story) => (
                <PressDepth
                  key={story.id}
                  style={[styles.row, useTwoColumns && styles.rowHalf]}
                  depth={0.025}
                  haptic="selection"
                  onPress={() => openStory(story.id)}
                >
                  <Text style={styles.nightNum}>{story.night}</Text>
                  <View style={styles.rowCopy}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {story.title}
                    </Text>
                    <Text style={styles.cardMeta}>
                      ~{story.minutes} min · {story.tense}
                    </Text>
                  </View>
                </PressDepth>
              ))}
            </View>
          </View>
        ) : null}

        {completed.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Completed</Text>
            <View style={[styles.grid, useTwoColumns && styles.gridWrap]}>
              {completed.map((story) => (
                <PressDepth
                  key={story.id}
                  style={[
                    styles.row,
                    styles.rowDone,
                    useTwoColumns && styles.rowHalf,
                  ]}
                  depth={0.025}
                  haptic="selection"
                  onPress={() => openStory(story.id)}
                >
                  <Text style={[styles.nightNum, styles.nightNumDone]}>
                    {story.night}
                  </Text>
                  <View style={styles.rowCopy}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {story.title}
                    </Text>
                    <Text style={styles.cardMeta}>Understood</Text>
                  </View>
                </PressDepth>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    gap: 12,
  },
  back: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
  },
  backText: {
    fontFamily: fonts.uiBold,
    color: colors.accentDeep,
    fontSize: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  title: {
    fontFamily: fonts.display,
    color: colors.ink,
    letterSpacing: -0.8,
  },
  subtitle: {
    fontFamily: fonts.uiSemi,
    fontSize: type.label,
    color: colors.inkMuted,
  },
  lede: {
    fontFamily: fonts.ui,
    fontSize: type.body,
    color: colors.inkSoft,
    lineHeight: 24,
  },
  featured: {
    gap: 8,
    padding: space.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    ...lift,
  },
  featuredKicker: {
    fontFamily: fonts.uiBold,
    fontSize: type.meta,
    color: colors.mintDeep,
  },
  featuredTitle: {
    fontFamily: fonts.display,
    color: colors.ink,
    letterSpacing: -0.4,
  },
  featuredEn: {
    fontFamily: fonts.ui,
    fontSize: type.label,
    color: colors.inkMuted,
  },
  featuredMeta: {
    fontFamily: fonts.uiSemi,
    fontSize: type.meta,
    color: colors.inkMuted,
    marginBottom: 4,
  },
  section: { gap: 8, marginTop: 8 },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: type.section,
    color: colors.ink,
  },
  grid: { gap: 8 },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surfaceMute,
    borderRadius: radius.md,
    paddingVertical: 16,
    paddingHorizontal: 16,
    minHeight: 64,
    width: '100%',
    ...liftSoft,
  },
  rowHalf: {
    width: '48.5%',
    flexGrow: 1,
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
  rowCopy: { flex: 1, gap: 2, minWidth: 0 },
  cardTitle: {
    fontFamily: fonts.uiBold,
    color: colors.ink,
    fontSize: 16,
  },
  cardMeta: {
    fontFamily: fonts.ui,
    fontSize: type.meta,
    color: colors.inkMuted,
  },
})
