import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { hydrateStorage } from './src/lib/storage'
import { HubScreen } from './src/screens/HubScreen'
import { StudyScreen } from './src/screens/StudyScreen'
import { StoriesScreen } from './src/screens/StoriesScreen'
import { ExamScreen } from './src/screens/ExamScreen'
import type { TrackId } from './src/theme/tokens'
import type { FlashTrackId } from './src/lib/tracks'
import { colors } from './src/theme/tokens'

const FLASH: FlashTrackId[] = [
  'foundations',
  'grammar',
  'phrases',
  'daily',
  'verbs',
  'numbers',
  'colors',
]

export default function App() {
  const [ready, setReady] = useState(false)
  const [track, setTrack] = useState<TrackId | 'hub'>('hub')

  useEffect(() => {
    void hydrateStorage().then(() => setReady(true))
  }, [])

  if (!ready) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.accent} />
        <StatusBar style="dark" />
      </View>
    )
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {track === 'hub' && (
        <HubScreen onOpenTrack={(id) => setTrack(id)} />
      )}
      {FLASH.includes(track as FlashTrackId) && (
        <StudyScreen
          trackId={track as FlashTrackId}
          onBack={() => setTrack('hub')}
        />
      )}
      {track === 'stories' && (
        <StoriesScreen onBack={() => setTrack('hub')} />
      )}
      {track === 'exam' && <ExamScreen onBack={() => setTrack('hub')} />}
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
})
