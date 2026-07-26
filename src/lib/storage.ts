import AsyncStorage from '@react-native-async-storage/async-storage'

/** In-memory mirror so progress APIs stay synchronous like the web app. */
const memory = new Map<string, string>()
let hydrated = false

export function kvGet(key: string): string | null {
  return memory.has(key) ? (memory.get(key) as string) : null
}

export function kvSet(key: string, value: string): void {
  memory.set(key, value)
  void AsyncStorage.setItem(key, value)
}

export function kvRemove(key: string): void {
  memory.delete(key)
  void AsyncStorage.removeItem(key)
}

/** Load Habla keys into memory before rendering tracks. */
export async function hydrateStorage(): Promise<void> {
  if (hydrated) return
  try {
    const keys = await AsyncStorage.getAllKeys()
    const hablaKeys = keys.filter(
      (k) => k.startsWith('habla:') || k.startsWith('lexora:') || k.startsWith('making-requests'),
    )
    if (hablaKeys.length > 0) {
      const pairs = await AsyncStorage.multiGet(hablaKeys)
      for (const [k, v] of pairs) {
        if (k && v != null) memory.set(k, v)
      }
    }
  } catch {
    // Fresh install / restricted storage
  }
  hydrated = true
}

export function isStorageHydrated(): boolean {
  return hydrated
}
