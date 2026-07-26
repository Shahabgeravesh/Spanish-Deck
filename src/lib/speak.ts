import * as Speech from 'expo-speech'

/** Speak Spanish text aloud (App Store–friendly TTS). */
export function speakSpanish(text: string): void {
  const cleaned = text.trim()
  if (!cleaned) return
  try {
    Speech.stop()
    Speech.speak(cleaned, {
      language: 'es-ES',
      rate: 0.9,
    })
  } catch {
    // TTS unavailable on some simulators
  }
}

export function stopSpeaking(): void {
  try {
    Speech.stop()
  } catch {
    // ignore
  }
}
