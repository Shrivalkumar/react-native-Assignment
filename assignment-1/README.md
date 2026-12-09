# CampusStore (campusstore-mobile)

A campus-essentials browsing app built with Expo + React Native + TypeScript.

## Run

```bash
npm install
npx expo start      # press i for iOS simulator, a for Android, w for web
```

## Milestone 1 — Static home shell

- `SafeAreaView` (top/left/right edges) wraps a `ScrollView`.
- Header: app name, tagline "Ready for your next class" and a campus location badge laid out in a `flexDirection: 'row'` row.
- Uncontrolled search `TextInput` with a descriptive placeholder.
- "Shop by Category" section title + intro text (cards come in milestone 2).
- All styles live in `StyleSheet.create`; every string is inside `<Text>`.
