import { useState } from 'react'
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
} from 'react-native'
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
import { colors } from '../theme/tokens'
import type { RootStackParamList } from '../navigation/types'

type Phase = 'start' | 'exam' | 'result'
type Props = NativeStackScreenProps<RootStackParamList, 'Exam'>

export function ExamScreen({ navigation }: Props) {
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
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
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
          <Text style={styles.meta}>
            {index + 1} / {queue.length} · Score {score}
          </Text>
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
            <Text style={styles.feedback}>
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
          <Pressable style={styles.primary} onPress={() => setPhase('start')}>
            <Text style={styles.primaryText}>Try another</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  back: { alignSelf: 'flex-start', marginBottom: 8 },
  backText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.accentDeep,
    fontSize: 16,
  },
  title: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 32,
    color: colors.ink,
    marginBottom: 8,
  },
  panel: { gap: 12 },
  blurb: {
    fontFamily: 'DMSans_500Medium',
    color: colors.inkMuted,
    lineHeight: 22,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipOn: { backgroundColor: '#FFEDD5', borderColor: '#FB923C' },
  chipText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.inkMuted,
  },
  chipTextOn: { color: '#9A3412' },
  primary: {
    backgroundColor: colors.good,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryText: {
    fontFamily: 'DMSans_700Bold',
    color: '#fff',
    fontSize: 17,
  },
  meta: {
    fontFamily: 'DMSans_700Bold',
    color: colors.inkMuted,
  },
  instruction: {
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
    fontFamily: 'DMSans_700Bold',
    color: colors.coral,
  },
  prompt: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 24,
    color: colors.ink,
  },
  cloze: {
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    fontSize: 18,
    fontFamily: 'DMSans_700Bold',
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 18,
    fontFamily: 'DMSans_500Medium',
    color: colors.ink,
  },
  inputOk: { borderColor: colors.good, backgroundColor: colors.goodSoft },
  inputBad: { borderColor: colors.bad, backgroundColor: colors.badSoft },
  feedback: {
    fontFamily: 'DMSans_700Bold',
    color: colors.ink,
  },
  doneTitle: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 36,
    color: colors.ink,
  },
})
