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

## Milestone 3 — Category navigation

- `src/app/_layout.tsx` is the root **Stack**; `src/app/(tabs)/_layout.tsx` holds the native tab navigator (Home, Explore).
- One dynamic screen `src/app/category/[id].tsx` serves every category.
- Home calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })` inside the card press callback.
- The category screen reads `id` with `useLocalSearchParams<{ id: string }>()`, looks it up with `categories.find(...)`, and sets the header with `category?.name ?? 'Category'`.
- Unknown IDs (e.g. `/category/999`) render "Category not found" with a Back to Home button; the header back arrow returns to Home.

## Milestone 4 — Product data + reusable ProductCard

- `src/data/products.ts` exports the `Product` type (`id, categoryId, name, price: number, quantity, image`) and 17 campus products across 5 categories (2–4 each). Every `categoryId` matches a real `Category.id`; Campus Merch (`6`) is intentionally empty.
- `src/components/ProductCard.tsx` takes `product: Product` and `onAdd: (product: Product) => void`; it shows image, name (max 2 lines), pack size, `₹` price and an ADD `Pressable`.
- The category screen uses `products.filter(p => p.categoryId === id)` and renders cards with `ScrollView` + `map` (key = `product.id`).
- ADD shows a product-specific "Cart coming soon" `Alert` — no cart state.
