import { useState } from 'react'
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  EXAM_SECTIONS,
  buildExamQuestions,
  type ExamQuestion,
  type ExamSectionId,
} from '../data/exam'
import { answersMatch } from '../lib/examAnswer'
import {
  loadExamProgress,
  recordExamAttempt,
  saveExamProgress,
  sectionBestPercent,
} from '../lib/examProgress'
import { saveSession } from '../lib/session'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { colors, lift, liftSoft, radius, space } from '../theme/tokens'
import { fonts, type, typeScale } from '../theme/typography'
import { useAppLayout } from '../theme/layout'
import { Atmosphere } from '../components/Atmosphere'
import { AppButton } from '../components/AppButton'
import { ProgressMeter } from '../components/ProgressMeter'
import { TrackMark } from '../components/TrackMark'
import type { RootStackParamList } from '../navigation/types'

type Phase = 'start' | 'exam' | 'result'
type Props = NativeStackScreenProps<RootStackParamList, 'Exam'>

const QUESTION_COUNTS = [8, 12, 16] as const

export function ExamScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const { isTablet, useTwoColumns, contentPad, maxContentWidth } =
    useAppLayout()
  const onBack = () => navigation.goBack()
  const [phase, setPhase] = useState<Phase>('start')
  const [section, setSection] = useState<ExamSectionId>('foundations')
  const [questionCount, setQuestionCount] = useState<number>(12)
  const [progress, setProgress] = useState(loadExamProgress)
  const [queue, setQueue] = useState<ExamQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [input, setInput] = useState('')
  const [checked, setChecked] = useState(false)
  const [wasCorrect, setWasCorrect] = useState(false)
  const [score, setScore] = useState(0)

  const current = queue[index]
  const sectionMeta = EXAM_SECTIONS.find((s) => s.id === section)
  const sectionLabel = sectionMeta?.label ?? section
  const best = sectionBestPercent(progress, section)
  const approxMinutes = Math.max(3, Math.round(questionCount * 0.4))

  const start = () => {
    saveSession({ lastTrack: 'exam' })
    setQueue(buildExamQuestions(section, questionCount))
    setIndex(0)
    setScore(0)
    setInput('')
    setChecked(false)
    setWasCorrect(false)
    setPhase('exam')
  }

  const finishWithScore = (finalScore: number) => {
    const recorded = recordExamAttempt(
      progress,
      section,
      finalScore,
      queue.length,
    )
    setProgress(recorded)
    saveExamProgress(recorded)
    setScore(finalScore)
    setPhase('result')
  }

  const onPrimary = () => {
    if (!current) return
    if (!checked) {
      const ok = answersMatch(input, current.answers)
      setWasCorrect(ok)
      setChecked(true)
      if (ok) setScore((s) => s + 1)
      return
    }
    const finalScore = score
    if (index >= queue.length - 1) {
      finishWithScore(finalScore)
      return
    }
    setIndex((i) => i + 1)
    setInput('')
    setChecked(false)
    setWasCorrect(false)
  }

  return (
    <View style={styles.root}>
      <Atmosphere tone="exam" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: insets.top + 12,
              paddingBottom: insets.bottom + 40,
              paddingHorizontal: contentPad,
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable onPress={onBack} style={styles.back} hitSlop={12}>
            <Text style={styles.backText}>← Home</Text>
          </Pressable>

          <View style={styles.headerRow}>
            <TrackMark id="exam" tint={colors.coral} size={isTablet ? 60 : 52} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text
                style={[
                  styles.title,
                  { fontSize: typeScale('page', isTablet) },
                ]}
              >
                Exam
              </Text>
              <Text style={styles.subtitle}>Test what you know</Text>
            </View>
          </View>

          {phase === 'start' && (
            <View
              style={[styles.landing, useTwoColumns && styles.landingSplit]}
            >
              <View style={styles.landingMain}>
                <Text style={styles.blurb}>
                  Type answers without peeking. Choose a chapter and question
                  count, then prove what you have learned.
                </Text>

                <Text style={styles.filterLabel}>Chapter</Text>
                <View style={styles.chips}>
                  {EXAM_SECTIONS.map((s) => (
                    <Pressable
                      key={s.id}
                      style={[
                        styles.chip,
                        section === s.id && styles.chipOn,
                      ]}
                      onPress={() => setSection(s.id)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          section === s.id && styles.chipTextOn,
                        ]}
                      >
                        {s.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.filterLabel}>Questions</Text>
                <View style={styles.chips}>
                  {QUESTION_COUNTS.map((n) => (
                    <Pressable
                      key={n}
                      style={[
                        styles.chip,
                        questionCount === n && styles.chipOn,
                      ]}
                      onPress={() => setQuestionCount(n)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          questionCount === n && styles.chipTextOn,
                        ]}
                      >
                        {n}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <AppButton label="Start exam" onPress={start} />
              </View>

              <View style={styles.summary}>
                <Text style={styles.summaryTitle}>Exam preview</Text>
                <Text style={styles.summaryLine}>
                  {sectionMeta?.blurb ?? 'Typed answers without peeking.'}
                </Text>
                <View style={styles.summaryList}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Chapter</Text>
                    <Text style={styles.summaryVal}>{sectionLabel}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Questions</Text>
                    <Text style={styles.summaryVal}>{questionCount}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>About</Text>
                    <Text style={styles.summaryVal}>
                      {approxMinutes} min
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Best score</Text>
                    <Text style={styles.summaryVal}>
                      {best > 0 ? `${best}%` : '—'}
                    </Text>
                  </View>
                </View>
                <ProgressMeter
                  label="Best for this chapter"
                  percent={best}
                  tint={colors.coral}
                  size="sm"
                />
              </View>
            </View>
          )}

          {phase === 'exam' && current && (
            <View style={styles.panel}>
              <View style={styles.metaRow}>
                <Text style={styles.meta}>
                  {index + 1} / {queue.length}
                </Text>
                <Text style={styles.score}>Score {score}</Text>
              </View>
              <Text style={styles.instruction}>{current.instruction}</Text>
              <Text
                style={[
                  styles.prompt,
                  { fontSize: typeScale('cardPrompt', isTablet) },
                ]}
              >
                {current.prompt}
              </Text>
              {current.cloze ? (
                <Text style={styles.cloze}>{current.cloze}</Text>
              ) : null}
              <TextInput
                style={[
                  styles.input,
                  checked && (wasCorrect ? styles.inputOk : styles.inputBad),
                ]}
                value={input}
                onChangeText={setInput}
                editable={!checked}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Type your answer…"
                placeholderTextColor={colors.inkMuted}
              />
              {checked && (
                <Text
                  style={[
                    styles.feedback,
                    wasCorrect ? styles.feedbackOk : styles.feedbackBad,
                  ]}
                >
                  {wasCorrect ? 'Correct' : `Answer: ${current.answers[0]}`}
                </Text>
              )}
              <AppButton
                label={
                  !checked
                    ? 'Check'
                    : index >= queue.length - 1
                      ? 'Finish'
                      : 'Next'
                }
                onPress={onPrimary}
              />
            </View>
          )}

          {phase === 'result' && (
            <View style={styles.panel}>
              <Text
                style={[
                  styles.doneTitle,
                  { fontSize: typeScale('display', isTablet) + 12 },
                ]}
              >
                {score} / {queue.length}
              </Text>
              <Text style={styles.blurb}>
                {Math.round((score / Math.max(1, queue.length)) * 100)}% on{' '}
                {sectionLabel}
              </Text>
              <AppButton
                label="Try another"
                onPress={() => setPhase('start')}
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
  landing: { gap: 16 },
  landingSplit: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 18,
  },
  landingMain: { flex: 1.2, gap: 12, minWidth: 0 },
  panel: { gap: 14 },
  blurb: {
    fontFamily: fonts.ui,
    color: colors.inkMuted,
    lineHeight: 24,
    fontSize: type.body,
  },
  filterLabel: {
    fontFamily: fonts.uiBold,
    fontSize: type.meta,
    color: colors.inkSoft,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMute,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipOn: {
    backgroundColor: colors.coralSoft,
    borderColor: colors.coral,
    borderWidth: 2,
  },
  chipText: {
    fontFamily: fonts.uiBold,
    color: colors.inkMuted,
  },
  chipTextOn: { color: colors.coral },
  summary: {
    flex: 0.9,
    gap: 10,
    padding: space.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    ...lift,
    maxWidth: 340,
  },
  summaryTitle: {
    fontFamily: fonts.display,
    fontSize: type.section,
    color: colors.ink,
  },
  summaryLine: {
    fontFamily: fonts.ui,
    fontSize: type.label,
    color: colors.inkMuted,
    lineHeight: 20,
  },
  summaryList: { gap: 8 },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryKey: {
    fontFamily: fonts.ui,
    fontSize: type.label,
    color: colors.inkMuted,
  },
  summaryVal: {
    fontFamily: fonts.uiBold,
    fontSize: type.label,
    color: colors.ink,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  meta: {
    fontFamily: fonts.uiBold,
    color: colors.inkMuted,
    fontSize: 14,
  },
  score: {
    fontFamily: fonts.uiBold,
    color: colors.accentDeep,
    fontSize: 14,
  },
  instruction: {
    fontSize: 12,
    fontFamily: fonts.uiBold,
    color: colors.coral,
  },
  prompt: {
    fontFamily: fonts.display,
    color: colors.ink,
    letterSpacing: -0.4,
    lineHeight: 34,
  },
  cloze: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    fontSize: 18,
    fontFamily: fonts.uiBold,
    color: colors.ink,
    ...liftSoft,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 16,
    paddingVertical: 15,
    fontSize: 18,
    fontFamily: fonts.ui,
    color: colors.ink,
    minHeight: 52,
  },
  inputOk: { borderColor: colors.good, backgroundColor: colors.goodSoft },
  inputBad: { borderColor: colors.bad, backgroundColor: colors.badSoft },
  feedback: {
    fontFamily: fonts.uiBold,
    fontSize: 15,
  },
  feedbackOk: { color: colors.good },
  feedbackBad: { color: colors.bad },
  doneTitle: {
    fontFamily: fonts.display,
    color: colors.ink,
    letterSpacing: -1,
  },
})
