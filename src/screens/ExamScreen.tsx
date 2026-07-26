import { useState } from 'react'
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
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
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { colors, lift, radius, space } from '../theme/tokens'
import { fonts } from '../theme/typography'
import { Atmosphere } from '../components/Atmosphere'
import type { RootStackParamList } from '../navigation/types'

type Phase = 'start' | 'exam' | 'result'
type Props = NativeStackScreenProps<RootStackParamList, 'Exam'>

export function ExamScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const onBack = () => navigation.goBack()
  const [phase, setPhase] = useState<Phase>('start')
  const [section, setSection] = useState<ExamSectionId>('foundations')
  const [progress, setProgress] = useState(loadExamProgress)
  const [queue, setQueue] = useState<ExamQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [input, setInput] = useState('')
  const [checked, setChecked] = useState(false)
  const [wasCorrect, setWasCorrect] = useState(false)
  const [score, setScore] = useState(0)

  const current = queue[index]
  const sectionLabel =
    EXAM_SECTIONS.find((s) => s.id === section)?.label ?? section
  const best = sectionBestPercent(progress, section)

  const start = () => {
    setQueue(buildExamQuestions(section, 12))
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
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>← Home</Text>
        </Pressable>
        <Text style={styles.title}>Exam</Text>

        {phase === 'start' && (
          <View style={styles.panel}>
            <Text style={styles.blurb}>
              Type answers without peeking. Best for {sectionLabel}: {best}%
            </Text>
            <View style={styles.chips}>
              {EXAM_SECTIONS.map((s) => (
                <Pressable
                  key={s.id}
                  style={[styles.chip, section === s.id && styles.chipOn]}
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
            <Pressable style={styles.primary} onPress={start}>
              <Text style={styles.primaryText}>Start exam</Text>
            </Pressable>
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
            <Text style={styles.prompt}>{current.prompt}</Text>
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
            <Pressable style={styles.primary} onPress={onPrimary}>
              <Text style={styles.primaryText}>
                {!checked
                  ? 'Check'
                  : index >= queue.length - 1
                    ? 'Finish'
                    : 'Next'}
              </Text>
            </Pressable>
          </View>
        )}

        {phase === 'result' && (
          <View style={styles.panel}>
            <Text style={styles.doneTitle}>
              {score} / {queue.length}
            </Text>
            <Text style={styles.blurb}>
              {Math.round((score / Math.max(1, queue.length)) * 100)}% on{' '}
              {sectionLabel}
            </Text>
            <Pressable
              style={styles.primary}
              onPress={() => setPhase('start')}
            >
              <Text style={styles.primaryText}>Try another</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: space.lg,
    gap: 8,
  },
  back: { alignSelf: 'flex-start', marginBottom: 4 },
  backText: {
    fontFamily: fonts.uiBold,
    color: colors.accentDeep,
    fontSize: 16,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 36,
    color: colors.ink,
    letterSpacing: -0.8,
    marginBottom: 8,
  },
  panel: { gap: 14 },
  blurb: {
    fontFamily: fonts.ui,
    color: colors.inkMuted,
    lineHeight: 24,
    fontSize: 16,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMute,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipOn: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  chipText: {
    fontFamily: fonts.uiBold,
    color: colors.inkMuted,
  },
  chipTextOn: { color: colors.onAccent },
  primary: {
    backgroundColor: colors.coral,
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryText: {
    fontFamily: fonts.uiBold,
    color: colors.onAccent,
    fontSize: 17,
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
    textTransform: 'uppercase',
    letterSpacing: 1.1,
    fontSize: 11,
    fontFamily: fonts.uiBold,
    color: colors.coral,
  },
  prompt: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.ink,
    letterSpacing: -0.4,
    lineHeight: 32,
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
    ...lift,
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
    fontSize: 48,
    color: colors.ink,
    letterSpacing: -1,
  },
})
