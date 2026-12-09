# CampusStore (campusstore-mobile)

A campus-essentials **browsing** app — stationery, snacks, study gear, bottles and room
essentials from the store next to the library. Built with Expo, React Native, TypeScript
and Expo Router using only core RN components, `StyleSheet` and local mock arrays.
It is not a checkout app: **ADD** only shows a product-specific "cart coming soon" alert.

## Run

```bash
npm install
npx expo start        # scan the QR code with Expo Go, or press i / a / w
npx tsc --noEmit      # type-check
```

## Navigation flow

```text
Root Stack (src/app/_layout.tsx)
├── (tabs)  — native tab navigator, header hidden
│   ├── Home     (index.tsx)    search preview + category grid
│   │      └── tap a CategoryCard → router.push('/category/[id]', { id })
│   └── Explore  (explore.tsx)  store info
└── category/[id]               pushed on the root Stack (header + back arrow)
       ├── valid id, has products → 2-column FlatList of ProductCards → ADD → Alert
       ├── valid id, 0 products   → ListEmptyComponent ("Shelf is empty for now")
       └── unknown id             → separate "404 · Category not found" view + Back to Home
```

## Folder tree

```text
src/
  app/
    _layout.tsx            root Stack
    (tabs)/
      _layout.tsx          NativeTabs: Home, Explore
      index.tsx            Home screen
      explore.tsx          Explore screen
    category/
      [id].tsx             single dynamic category screen
  components/
    CategoryCard.tsx       reusable category tile (Pressable + Image)
    ProductCard.tsx        reusable product card with ADD
  constants/
    colors.ts              shared palette
  data/
    categories.ts          Category type + 6 categories
    products.ts            Product type + 17 products
docs/screenshots/          README screenshots
```

## TypeScript models

```ts
// src/data/categories.ts
export type Category = {
  id: string;
  name: string;
  image: string;
};

// src/data/products.ts
export type Product = {
  id: string;
  categoryId: string; // refers to Category.id
  name: string;
  price: number;      // numeric in data, "₹" added in the UI
  quantity: string;   // pack size, e.g. "Pack of 6"
  image: string;
};
```

| Category (id) | Products |
|---|---|
| Stationery (1) | 3 |
| Snacks (2) | 3 |
| Study Gear (3) | 4 |
| Bottles & Sippers (4) | 3 |
| Room Essentials (5) | 4 |
| Campus Merch (6) | 0 — intentionally empty, demonstrates the empty state |

## Milestones

| Tag | What was added |
|---|---|
| `assignment-1` | Static Home: `SafeAreaView`, `ScrollView`, header row (name, tagline, campus location) using `flexDirection: 'row'`, uncontrolled search `TextInput`, "Shop by Category" intro, `StyleSheet.create`. |
| `assignment-2` | Controlled search (`searchQuery` + `value`/`onChangeText`), Clear button only when non-empty, "Searching for: …" preview when `trim()` is non-empty; `Category` type + data; reusable `CategoryCard` with `onPress` callback; `categories.map` into a `flexWrap` 2-column grid; tap → Alert. |
| `assignment-3` | Root `Stack` + `(tabs)` native tabs; `category/[id].tsx`; `router.push({ pathname: '/category/[id]', params: { id } })`; typed `useLocalSearchParams`; `categories.find`; title via `category?.name ?? 'Category'`; "Category not found". |
| `assignment-4` | `Product` type + 17 products; `ProductCard` with typed `onAdd`; `products.filter(p => p.categoryId === id)` rendered with `ScrollView` + `map`; ADD → product-specific Alert. |
| `assignment-5` | Product list moved to `FlatList` (`data`, `renderItem`, `keyExtractor`, `numColumns={2}`, `columnWrapperStyle`, `ListHeaderComponent` with title + count, `ListEmptyComponent`); distinct not-found view; odd-count last card keeps half width; final README. |

## Test scenarios

| # | Scenario | Expected | Result |
|---|---|---|---|
| 1 | Launch app | Home shows header, search, category grid; tabs visible | ✅ |
| 2 | Type "  graph paper " | Clear appears; preview shows "Searching for: graph paper" (trimmed); categories are **not** filtered | ✅ |
| 3 | Tap Clear | Input empties, Clear and preview disappear | ✅ |
| 4 | Tap each of the 6 categories | Category screen opens with the matching title | ✅ |
| 5 | Open Study Gear | 4 cards, 2 per row, "4 items on the shelf" | ✅ |
| 6 | Open Snacks (3 items) | Last card stays half width, not stretched | ✅ |
| 7 | Tap ADD on "Wireless Mouse" | Alert "Cart coming soon" naming Wireless Mouse (₹549); nothing else changes | Check on device (Expo Go) — `Alert` is a no-op on web |
| 8 | Open Campus Merch | Header "0 items on the shelf" + "Shelf is empty for now" | ✅ |
| 9 | Open `/category/999` | "404 · Category not found" + Back to Home (different from #8) | ✅ |
| 10 | Back arrow / Back to Home | Returns to Home with tabs | ✅ |
| 11 | Explore tab | Explore screen renders; Home tab returns to Home | ✅ |
| 12 | `npx tsc --noEmit` | No type errors | ✅ |

## Screenshots

Captured from the web build at a 390 × 844 phone viewport. On web, Expo Router's native
tabs render as a floating pill at the top of the screen; on iOS/Android they appear as the
normal bottom tab bar.

| Home + search preview | Category grid | Odd-count grid |
|---|---|---|
| ![Home](docs/screenshots/01-home-search.png) | ![Grid](docs/screenshots/02-category-grid.png) | ![Odd](docs/screenshots/03-odd-count-grid.png) |

| Valid empty category | Unknown category | Explore tab |
|---|---|---|
| ![Empty](docs/screenshots/04-empty-category.png) | ![Not found](docs/screenshots/05-category-not-found.png) | ![Explore](docs/screenshots/06-explore-tab.png) |

## Notes

- Product and category photos are Unsplash images loaded over HTTPS. If the network blocks
  them, each image area keeps a tinted background so the card layout and text stay readable.
- Out of scope by design: cart state, quantities, persistence, auth, APIs.
