import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import {
  SourceSerif4_600SemiBold,
  SourceSerif4_700Bold,
} from '@expo-google-fonts/source-serif-4'
import {
  SourceSans3_500Medium,
  SourceSans3_600SemiBold,
  SourceSans3_700Bold,
} from '@expo-google-fonts/source-sans-3'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { hydrateStorage, flushStorage } from './src/lib/storage'
import { loadOnboard } from './src/lib/onboard'
import { WelcomeScreen } from './src/screens/WelcomeScreen'
import { HubScreen } from './src/screens/HubScreen'
import { PracticeScreen } from './src/screens/PracticeScreen'
import { StoriesScreen } from './src/screens/StoriesScreen'
import { StoryDetailScreen } from './src/screens/StoryDetailScreen'
import { ExamScreen } from './src/screens/ExamScreen'
import { colors } from './src/theme/tokens'
import type { RootStackParamList } from './src/navigation/types'

const Stack = createNativeStackNavigator<RootStackParamList>()

const linking = {
  prefixes: ['habla://', 'exp://127.0.0.1:8081/--/', 'exp://localhost:8081/--/'],
  config: {
    screens: {
      Welcome: 'welcome',
      Home: 'home',
      Practice: {
        path: 'practice/:deck?',
        parse: {
          reverse: (value: string) => value === '1' || value === 'true',
          reveal: (value: string) => value === '1' || value === 'true',
        },
        stringify: {
          reverse: (value: boolean) => (value ? '1' : '0'),
          reveal: (value: boolean) => (value ? '1' : '0'),
        },
      },
      Stories: 'stories',
      Story: 'story/:storyId',
      Exam: 'exam',
    },
  },
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [seenWelcome, setSeenWelcome] = useState(false)
  const [fontsLoaded] = useFonts({
    SourceSerif4_600SemiBold,
    SourceSerif4_700Bold,
    SourceSans3_500Medium,
    SourceSans3_600SemiBold,
    SourceSans3_700Bold,
  })

  useEffect(() => {
    void hydrateStorage().then(() => {
      setSeenWelcome(loadOnboard().seenWelcome)
      setReady(true)
    })
    return () => {
      void flushStorage()
    }
  }, [])

  if (!ready || !fontsLoaded) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.accent} />
        <StatusBar style="dark" />
      </View>
    )
  }

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <NavigationContainer linking={linking}>
          <Stack.Navigator
            initialRouteName={seenWelcome ? 'Home' : 'Welcome'}
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              gestureEnabled: true,
              fullScreenGestureEnabled: true,
              gestureDirection: 'horizontal',
            }}
          >
            <Stack.Screen
              name="Welcome"
              component={WelcomeScreen}
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen name="Home" component={HubScreen} />
            <Stack.Screen name="Practice" component={PracticeScreen} />
            <Stack.Screen name="Stories" component={StoriesScreen} />
            <Stack.Screen name="Story" component={StoryDetailScreen} />
            <Stack.Screen name="Exam" component={ExamScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
})
