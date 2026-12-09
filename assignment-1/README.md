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

## Milestone 2 — Interactive Home + data-driven categories

- `searchQuery` state drives a **controlled** `TextInput` (`value` + `onChangeText`).
- "Clear" button renders only while the input is non-empty; "Searching for: …" preview renders only when `searchQuery.trim()` is non-empty (no filtering yet).
- `src/data/categories.ts` exports the `Category` type and six original campus categories.
- `src/components/CategoryCard.tsx` takes `category: Category` and an `onPress(category)` callback and renders an accessible `Pressable` with an `Image` and name.
- Home renders `categories.map(...)` (key = `category.id`) into a two-column `flexWrap` grid. Tapping a card shows an `Alert` with that category's name.
