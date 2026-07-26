import AsyncStorage from '@react-native-async-storage/async-storage'
import { AppState, type NativeEventSubscription } from 'react-native'

/** In-memory mirror so progress APIs stay synchronous like the web app. */
const memory = new Map<string, string>()
let hydrated = false
/** Serialize writes so progress is not lost if the app backgrounds mid-save. */
let writeChain: Promise<void> = Promise.resolve()
let appStateSub: NativeEventSubscription | null = null

export function kvGet(key: string): string | null {
  return memory.has(key) ? (memory.get(key) as string) : null
}

export function kvSet(key: string, value: string): void {
  memory.set(key, value)
  writeChain = writeChain
    .then(() => AsyncStorage.setItem(key, value))
    .catch(() => {
      // Keep memory copy; next flush/hydrate can retry.
    })
}

export function kvRemove(key: string): void {
  memory.delete(key)
  writeChain = writeChain
    .then(() => AsyncStorage.removeItem(key))
    .catch(() => {})
}

/** Wait until pending AsyncStorage writes finish. */
export async function flushStorage(): Promise<void> {
  await writeChain
}

/**
 * If a key is missing from memory, try loading it from disk.
 * Prevents wiping saved progress when hydrate missed a key.
 */
export async function pullKey(key: string): Promise<string | null> {
  if (memory.has(key)) return memory.get(key) as string
  try {
    const value = await AsyncStorage.getItem(key)
    if (value != null) memory.set(key, value)
    return value
  } catch {
    return null
  }
}

const KNOWN_KEYS = [
  'habla:session:v1',
  'habla:exam:v1',
  'habla:stories:v1',
  'habla:streak:v1',
  'habla:onboard:v1',
  'habla:foundations:v1',
  'habla:grammar:v1',
  'habla:phrases:v1',
  'habla:daily-phrases:v1',
  'habla:verbs:v1',
  'habla:numbers:v1',
  'habla:colors:v1',
]

/** Load Habla keys into memory before rendering tracks. */
export async function hydrateStorage(): Promise<void> {
  if (hydrated) return
  try {
    const keys = await AsyncStorage.getAllKeys()
    const fromDisk = new Set(
      keys.filter(
        (k) =>
          k.startsWith('habla:') ||
          k.startsWith('lexora:') ||
          k.startsWith('making-requests'),
      ),
    )
    for (const k of KNOWN_KEYS) fromDisk.add(k)

    const list = [...fromDisk]
    if (list.length > 0) {
      const pairs = await AsyncStorage.multiGet(list)
      for (const [k, v] of pairs) {
        if (k && v != null) memory.set(k, v)
      }
    }
  } catch {
    // Fresh install / restricted storage
  }
  hydrated = true
  watchAppState()
}

function watchAppState() {
  if (appStateSub) return
  appStateSub = AppState.addEventListener('change', (state) => {
    if (state === 'background' || state === 'inactive') {
      void flushStorage()
    }
  })
}

export function isStorageHydrated(): boolean {
  return hydrated
}
