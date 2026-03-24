# Mobile

React Native + Expo SDK 55, TypeScript, Expo Router.

## Layout
```
app/
  _layout.tsx         # root: auth redirect, useProximityAlert, useLocation
  (tabs)/             # Discover (swipe), Matches, Map, Profile
  auth/               # login.tsx, register.tsx
  chat/[matchId].tsx  # real-time chat
constants/config.ts   # API_BASE_URL, WS_BASE_URL — change here for server
services/api.ts       # axios + JWT interceptor, all API calls
services/websocket.ts # WebSocketClient, proximityWS, createChatWS
stores/authStore.ts   # zustand + SecureStore
hooks/useLocation.ts  # expo-location watcher, posts to /api/location
hooks/useProximityAlert.ts  # proximity WS → haptics vibration
```

## Building
```bash
npm install --legacy-peer-deps   # always use --legacy-peer-deps

# Debug (needs Metro running + adb reverse tcp:8081 tcp:8081)
npx expo run:android

# Release APK (standalone, shareable)
cd android && ./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk
cp ... DrunkMate.apk
```

## ADB helpers
```bash
~/Android/Sdk/platform-tools/adb devices
~/Android/Sdk/platform-tools/adb install DrunkMate.apk
~/Android/Sdk/platform-tools/adb reverse tcp:8081 tcp:8081
```

## Notes
- Keystore at `android/app/drunkmate.keystore` (gitignored), pass: `drunkmate123`
- `android/local.properties` is gitignored — recreate: `echo "sdk.dir=$HOME/Android/Sdk" > android/local.properties`
- Maps requires Google API key in `android/app/src/main/AndroidManifest.xml`
