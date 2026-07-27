import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors, lift, liftSoft, radius, space } from '../theme/tokens'
import { fonts, type, typeScale } from '../theme/typography'
import { useAppLayout } from '../theme/layout'
import { ProgressMeter } from './ProgressMeter'
import { TrackMark } from './TrackMark'
import type { DeckId } from '../theme/tokens'

type Stat = { label: string; value: string }

type Props = {
  trackId: DeckId
  tint: string
  title: string
  subtitle: string
  description: string
  masteryPct: number
  masteryDetail?: string
  stats: Stat[]
  previewPrompt?: string
  previewAnswer?: string
  previewHint?: string
  previewExtra?: ReactNode
  children?: ReactNode
  actions: ReactNode
  footer?: ReactNode
}

/** Shared rich opening layout for flashcard decks. */
export function TrackStartHero({
  trackId,
  tint,
  title,
  subtitle,
  description,
  masteryPct,
  masteryDetail,
  stats,
  previewPrompt,
  previewAnswer,
  previewHint = 'Example card',
  previewExtra,
  children,
  actions,
  footer,
}: Props) {
  const { useTwoColumns, isTablet } = useAppLayout()
  const showPreview = Boolean(previewPrompt || previewAnswer || previewExtra)

  return (
    <View style={[styles.root, useTwoColumns && styles.rootSplit]}>
      <View style={styles.main}>
        <Text style={[styles.brand, { fontSize: typeScale('brand', isTablet) }]}>
          Spanish Deck
        </Text>
        <View style={styles.titleRow}>
          <TrackMark id={trackId} tint={tint} size={isTablet ? 64 : 56} />
          <View style={styles.titleCopy}>
            <Text
              style={[styles.title, { fontSize: typeScale('page', isTablet) }]}
            >
              {title}
            </Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        </View>
        <Text style={[styles.lede, { fontSize: typeScale('body', isTablet) }]}>
          {description}
        </Text>

        <ProgressMeter
          label="Track progress"
          percent={masteryPct}
          detail={masteryDetail}
          tint={tint}
        />

        <View style={styles.stats}>
          {stats.map((s) => (
            <View key={s.label} style={styles.stat}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {children}

        <View style={styles.actions}>{actions}</View>
        {footer}
      </View>

      {showPreview ? (
        <View style={[styles.preview, useTwoColumns && styles.previewAside]}>
          <Text style={[styles.previewKicker, { color: tint }]}>
            {previewHint}
          </Text>
          <View style={styles.previewCard}>
            {previewExtra}
            {previewPrompt ? (
              <Text
                style={[
                  styles.previewPrompt,
                  { fontSize: typeScale('cardPrompt', isTablet) },
                ]}
              >
                {previewPrompt}
              </Text>
            ) : null}
            {previewAnswer ? (
              <Text
                style={[
                  styles.previewAnswer,
                  { fontSize: typeScale('cardAnswer', isTablet), color: tint },
                ]}
              >
                {previewAnswer}
              </Text>
            ) : null}
          </View>
          <Text style={styles.previewNote}>
            Reveal the answer, then mark Got it or Missed.
          </Text>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    gap: space.lg,
  },
  rootSplit: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  main: {
    flex: 1.35,
    gap: space.md,
    minWidth: 0,
  },
  brand: {
    fontFamily: fonts.display,
    color: colors.ink,
    letterSpacing: -1.1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  titleCopy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  title: {
    fontFamily: fonts.display,
    color: colors.ink,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: fonts.uiSemi,
    fontSize: type.label,
    color: colors.inkMuted,
  },
  lede: {
    fontFamily: fonts.ui,
    color: colors.inkSoft,
    lineHeight: 24,
  },
  stats: {
    flexDirection: 'row',
    gap: 8,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMute,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    ...liftSoft,
  },
  statValue: {
    fontFamily: fonts.display,
    fontSize: type.section,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  statLabel: {
    fontFamily: fonts.ui,
    fontSize: type.meta,
    color: colors.inkMuted,
  },
  actions: {
    gap: 10,
    marginTop: 4,
  },
  preview: {
    gap: 10,
    padding: space.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    ...lift,
  },
  previewAside: {
    flex: 0.9,
    maxWidth: 320,
    marginTop: 28,
  },
  previewKicker: {
    fontFamily: fonts.uiBold,
    fontSize: type.meta,
  },
  previewCard: {
    gap: 8,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.bgWarm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    minHeight: 120,
  },
  previewPrompt: {
    fontFamily: fonts.display,
    color: colors.ink,
    letterSpacing: -0.4,
    lineHeight: 34,
  },
  previewAnswer: {
    fontFamily: fonts.displaySemi,
    letterSpacing: -0.3,
    lineHeight: 32,
  },
  previewNote: {
    fontFamily: fonts.ui,
    fontSize: type.meta,
    color: colors.inkMuted,
  },
})
