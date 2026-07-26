import * as Speech from 'expo-speech'

type SpeakOptions = {
  onDone?: () => void
  onStopped?: () => void
}

/** Speak Spanish text aloud (App Store–friendly TTS). */
export function speakSpanish(text: string, opts?: SpeakOptions): void {
  const cleaned = text.trim()
  if (!cleaned) return
  try {
    Speech.stop()
    Speech.speak(cleaned, {
      language: 'es-ES',
      rate: 0.9,
      onDone: () => opts?.onDone?.(),
      onStopped: () => opts?.onStopped?.(),
      onError: () => opts?.onStopped?.(),
    })
  } catch {
    // TTS unavailable on some simulators
    opts?.onStopped?.()
  }
}

export function stopSpeaking(): void {
  try {
    Speech.stop()
  } catch {
    // ignore
  }
}

export async function isSpeaking(): Promise<boolean> {
  try {
    return await Speech.isSpeakingAsync()
  } catch {
    return false
  }
}
