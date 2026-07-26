# Spanish Deck (iOS / Android)

React Native (Expo) app for **Spanish Deck** — the same Spanish practice content as the website:

**Web (unchanged):** https://shahabgeravesh.github.io/Spanish-Flashcard/

This mobile app keeps the website online and adds an **App Store–ready** native build path via Expo Application Services (EAS).

## What’s included

- Hub with track mastery
- Flashcard tracks: Foundations, Grammar, Requests, Daily life, Verbs, Numbers, Colors
- Stories reader (31 nights)
- Exam mode
- Spanish TTS (`expo-speech`)
- Progress saved on-device (`AsyncStorage`, same key shapes as the web app)

## Develop

```bash
cd habla-app
npm install
npx expo start
```

Press `i` for iOS Simulator or scan the QR code with Expo Go.

## App Store setup (production)

1. **Apple Developer** account ($99/year) and an App Store Connect app named **Spanish Deck**.
2. Install EAS CLI and log in:
   ```bash
   npm install -g eas-cli
   eas login
   eas init   # writes real projectId into app.json
   ```
3. Confirm `app.json`:
   - `ios.bundleIdentifier`: `com.habla.spanish` (must be unique to you)
   - `version` / iOS `buildNumber`
4. Fill `eas.json` → `submit.production.ios` with your Apple ID, Team ID, and App Store Connect app id.
5. Build & submit:
   ```bash
   eas build --platform ios --profile production
   eas submit --platform ios --profile production
   ```

### Privacy / review notes

- No account / no tracking in v1
- Speech uses on-device / OS TTS
- `ITSAppUsesNonExemptEncryption: false` is set for export compliance when you only use standard HTTPS/OS APIs

## Android (optional)

```bash
eas build --platform android --profile production
```

Package: `com.habla.spanish`

## Relationship to the website

| | Website | This app |
|--|---------|----------|
| Stack | Vite + React | Expo + React Native |
| Hosting | GitHub Pages | App Store / Play Store |
| Content | Same `src/data` decks | Copied into `src/data` |
| Progress | `localStorage` | `AsyncStorage` |

Update content in either project, or later extract a shared package if you want a single source of truth.
