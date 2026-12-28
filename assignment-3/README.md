# CampusStore — Set 3: Cart and shared state (A11–A15)

CampusStore continues from [`../assignment-2`](../assignment-2) (A6–A10, live Supabase catalogue).
In this set it becomes a shopping app: visitors pick products, change counts and review their basket
across screens. The basket is **in memory only**; there is no checkout, payment, login or cart
persistence in this set.

Milestones are tagged `assignment-11` … `assignment-15`.

## Setup

```bash
npm install
cp .env.example .env
#   EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
#   EXPO_PUBLIC_SUPABASE_KEY=<publishable key>     # never the secret / service-role key
npx expo start --clear
npx tsc --noEmit        # type-check
npm run test:cart       # development tests for the cart logic (Node 22.18+)
```

The database is the same as in Set 2. For a new Supabase project run
[`database/schema.sql`](database/schema.sql) → [`database/seed.sql`](database/seed.sql) →
[`database/permissions.sql`](database/permissions.sql) in the SQL Editor.

## How the evidence was produced

- **Screenshots and demo clips** come from the Expo **web** build in Chromium at a 390 × 844 phone
  viewport. A Playwright script clicked the same buttons a user would. Navigation happened inside
  the app (card taps and Back), never with a page reload, so the in-memory basket is kept.
  Clips are in [`docs/demo/`](docs/demo).
- **iOS simulator** screenshots (Expo Go) are named `ios-*`.
- **Exact-price acceptance cases** (₹50 notebook, ₹30 pen, ₹80/₹25 items) are checked by
  [`tests/cart.test.mjs`](tests/cart.test.mjs). The live catalogue has no products at those prices, and
  I didn't change the shared seed data to make them up. The same behaviours are also shown in the app
  with real catalogue prices.

---

## A11 — Shared cart foundation

### What changed

| File | Purpose |
|---|---|
| [`src/types/cart.ts`](src/types/cart.ts) | `CartItem = { product: Product; count: number }`. `product.quantity` is the **package size** ("Pack of 6"); `count` is how many packages were **selected**. |
| [`src/context/cartUpdates.ts`](src/context/cartUpdates.ts) | Pure immutable helpers: `addItem` (find → append a new row **or** map → copy the matching row with `count + 1`) and `countOf`. |
| [`src/context/CartContext.tsx`](src/context/CartContext.tsx) | Typed context (`undefined` default), `CartProvider` that owns `useState<CartItem[]>([])`, and `useCart()`, which throws a clear error if it is used outside the provider. |
| [`src/app/_layout.tsx`](src/app/_layout.tsx) | `<CartProvider>` wraps the root `<Stack>` **once**, so every route shares one basket. |
| [`src/components/ProductCard.tsx`](src/components/ProductCard.tsx) | ADD calls `addToCart(product)` from context instead of showing the old "coming soon" alert. |
| [`src/app/category/[id].tsx`](src/app/category/[id].tsx) | Live Supabase fetching is unchanged. A **temporary** counter ("2 units in 1 row") is shown for testing. |

`addToCart` always uses a **functional update**, `setCartItems(prev => addItem(prev, product))`, so
each update starts from the latest state. Screens read the cart through `useCart()`; none of them
copies cart state into its own `useState`. Identity is the normalized string `Product.id`, never the
display name.

### Acceptance

| Case | How | Result |
|---|---|---|
| Add a ₹50 notebook twice → one row, count 2 | `tests/cart.test.mjs` (A11 test 1) · in app: Choco-Chunk Cookies ₹60 × ADD ×2 | ✅ 1 row, count 2 (`2 units in 1 row`) |
| Same display name, different ID → two rows | `tests/cart.test.mjs` (two "Spiral Notebook" products, ids 101 and 999) | ✅ two independent rows (1 and 2) |
| Navigate across categories and return | Snacks → Back → Stationery (add notebook) → Back → Snacks | ✅ cookies still `In cart: 2`; basket `3 units in 2 rows` |
| No context error, empty initial state | Opened all 6 categories on web and iOS | ✅ no error; the counter starts at 0 |
| Immutability | Test freezes the previous row and array, then adds again | ✅ a new array and new row are returned; the old row stays `count 1` |

```text
$ npm run test:cart
ok 1 - A11: adding the same product twice gives one row with count 2
ok 2 - A11: same display name but a different id stays as two independent rows
ok 3 - A11: updates never mutate the previous state
ok 4 - A11: empty initial state reports zero for any id
# pass 4   # fail 0
```

| Same product twice | Second category, same basket | Back to Snacks: count kept |
|---|---|---|
| ![](docs/screenshots/a11-01-same-product-twice-one-row.png) | ![](docs/screenshots/a11-02-second-category-shared-basket.png) | ![](docs/screenshots/a11-03-return-count-preserved.png) |

iOS simulator (Expo Go), Snacks opened by deep link: the context-backed counter renders with no provider error →
[`ios-a11-category-no-context-error.png`](docs/screenshots/ios-a11-category-no-context-error.png)

Demo: [`docs/demo/a11-shared-cart.webm`](docs/demo/a11-shared-cart.webm)

**Why the provider wraps the Stack:** a provider mounted inside `category/[id]` would be created
again, empty, every time that screen mounts. Then going back and opening another category would
lose the basket.
