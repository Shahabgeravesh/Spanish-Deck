import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import {
  Fraunces_700Bold,
} from '@expo-google-fonts/fraunces'
import {
  DMSans_500Medium,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { hydrateStorage } from './src/lib/storage'
import { HubScreen } from './src/screens/HubScreen'
import { PracticeScreen } from './src/screens/PracticeScreen'
import { StoriesScreen } from './src/screens/StoriesScreen'
import { ExamScreen } from './src/screens/ExamScreen'
import type { FlashTrackId } from './src/lib/tracks'
import { colors, type ModeId } from './src/theme/tokens'

type Route =
  | { name: 'home' }
  | { name: 'practice'; deck?: FlashTrackId }
  | { name: 'stories' }
  | { name: 'exam' }

export default function App() {
  const [ready, setReady] = useState(false)
  const [route, setRoute] = useState<Route>({ name: 'home' })
  const [fontsLoaded] = useFonts({
    Fraunces_700Bold,
    DMSans_500Medium,
    DMSans_700Bold,
  })

  useEffect(() => {
    void hydrateStorage().then(() => setReady(true))
  }, [])

  if (!ready || !fontsLoaded) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.accent} />
        <StatusBar style="dark" />
      </View>
    )
  }

  const openMode = (mode: ModeId) => {
    if (mode === 'practice') setRoute({ name: 'practice' })
    else if (mode === 'stories') setRoute({ name: 'stories' })
    else setRoute({ name: 'exam' })
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {route.name === 'home' && (
        <HubScreen
          onContinue={(deckId) => setRoute({ name: 'practice', deck: deckId })}
          onOpenMode={openMode}
        />
      )}
      {route.name === 'practice' && (
        <PracticeScreen
          initialDeck={route.deck}
          onBack={() => setRoute({ name: 'home' })}
        />
      )}
      {route.name === 'stories' && (
        <StoriesScreen onBack={() => setRoute({ name: 'home' })} />
      )}
      {route.name === 'exam' && (
        <ExamScreen onBack={() => setRoute({ name: 'home' })} />
      )}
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
