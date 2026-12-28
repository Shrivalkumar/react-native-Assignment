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

---

## A12 — ADD becomes a quantity selector

### What changed

- `decrementItem(items, productId)` in [`cartUpdates.ts`](src/context/cartUpdates.ts):
  - **unknown id** → returns the **same array** (a no-op, so nothing re-renders);
  - **count 1** → the row is **filtered out**, so no invisible zero-count rows are kept;
  - otherwise → `map` copies only that row with `count - 1`.
- `CartContext` exposes `decrementQuantity(productId)` → `setCartItems(prev => decrementItem(prev, productId))`.
- [`ProductCard`](src/components/ProductCard.tsx) reads `getProductCount(product.id)` from context and renders
  **ADD** when it is 0, otherwise **− count +**. The card has **no local count state**.
- Accessibility labels: `Add <name>`, `Increase <name>`, `Decrease <name>`, and the count reads
  `"<n> <name> in cart"` (a polite live region). Buttons have `hitSlop` for larger touch targets.
- Narrow cards: the footer wraps, so the stepper drops under the price rather than overflowing
  (checked at 320 px with a two-digit count). Product cards are not pressable themselves, so tapping
  − or + can't trigger any other navigation.

### Why functional updates matter here

Five quick taps can queue five updates before React re-renders. If the code were
`setCartItems(addItem(cartItems, p))`, every tap would read the same stale `cartItems` and the count
would end at 2 instead of 6. With `setCartItems(prev => addItem(prev, p))`, React applies each update
to the result of the one before it.

### Acceptance

| Case | Result |
|---|---|
| ADD → 1 → plus → 2 → minus → 1 → minus → ADD | ✅ web run printed `ADD → 1 → 2 → 1 → ADD`; test 5 passes |
| Rapid plus ×5 after the first ADD | ✅ count **6** (web: five back-to-back clicks with no delay; test 6 replays six queued functional updates) |
| Decrease an unknown ID (development test) | ✅ test 7: returns the same array, other rows unchanged |
| Navigate away and return | ✅ Snacks → Stationery → Snacks: cookies still `6`, noodles `1` |

| ADD → stepper | Last minus → ADD | Rapid plus = 6 | Back again: same basket | 320 px wide |
|---|---|---|---|---|
| ![](docs/screenshots/a12-01-add-becomes-stepper.png) | ![](docs/screenshots/a12-02-back-to-add-after-last-minus.png) | ![](docs/screenshots/a12-03-rapid-plus-count-6.png) | ![](docs/screenshots/a12-04-return-controls-match-basket.png) | ![](docs/screenshots/a12-05-narrow-320px-two-digit-count.png) |

Demo: [`docs/demo/a12-quantity-selector.webm`](docs/demo/a12-quantity-selector.webm)

---

## A13 — Floating cart summary

### What changed

- `cartTotals(items)` in [`cartUpdates.ts`](src/context/cartUpdates.ts) derives, with `reduce`:
  - `totalItems` = Σ `count` (units: two notebooks + one pen = **3**, although that is only 2 rows);
  - `totalAmount` = Σ `price × count`, summed in whole **paise** and divided by 100, so there is no floating-point drift.
- `CartProvider` calls `cartTotals(cartItems)` on every render and exposes `totalItems` / `totalAmount`.
  **There is no `useState` for totals.** A second state would have to be updated by every action, and
  any missed update (for example the decrement-to-zero branch) would leave the bar disagreeing with the
  rows. Deriving the totals means there is only one source of truth.
- [`FloatingCartBar`](src/components/FloatingCartBar.tsx): one reusable component showing the
  count, the amount formatted with `formatRupees` (`₹130.00`, [`src/lib/format.ts`](src/lib/format.ts))
  and **View Cart**. It returns `null` when the basket is empty.
  - It is mounted on **Home** (`aboveTabBar`, so it sits above the native bottom tab bar on iOS/Android)
    and on **category** screens (only once the products have loaded).
  - Position = safe-area bottom inset + gap (+ tab bar height on Home). Each screen adds
    `FLOATING_BAR_SPACE` to its scroll padding while the bar is visible, so the last product can still
    scroll fully above it.
- `router.push('/cart')` opens [`src/app/cart.tsx`](src/app/cart.tsx), a placeholder that shows the
  same derived totals (the full screen comes in A14). The A11 temporary counter has been removed.

### Acceptance

| Case | Exact-price test | In app (real catalogue prices) |
|---|---|---|
| 2 × ₹50 notebook + 1 × ₹30 pen → 3 items, ₹130.00 | ✅ test 9 | ✅ 2 × ₹60 cookies + 1 × ₹30 chips → `3 items, ₹150.00` |
| Decrease the notebook once → 2 items, ₹80.00 | ✅ test 10 | ✅ `2 items, ₹90.00` |
| Remove all units → bar disappears immediately | ✅ test 11 | ✅ bar `HIDDEN` straight after the last minus |
| View Cart opens the route; Back keeps the basket | — | ✅ `/cart` shows `3 items in 2 rows · ₹669.00`; Back → Study Gear still has the bar `₹669.00` and Mouse `1` |
| Last catalogue item reachable | — | ✅ Study Gear scrolled to the end: the last card's controls end at y=628, and the bar starts at y=768 |
| Same item added from several screens | — | ✅ cookies added on Snacks → Home bar `1 item ₹60.00` → reopened Snacks, + → `2 items ₹120.00` |

| 3 items ₹150 | Decrease → ₹90 | Empty → no bar | Home shows the same summary | Last item above the bar | /cart placeholder |
|---|---|---|---|---|---|
| ![](docs/screenshots/a13-01-three-items-150.png) | ![](docs/screenshots/a13-02-decrease-two-items-90.png) | ![](docs/screenshots/a13-03-empty-bar-hidden.png) | ![](docs/screenshots/a13-04-home-shows-same-summary.png) | ![](docs/screenshots/a13-05-last-item-above-bar.png) | ![](docs/screenshots/a13-06-cart-route-placeholder.png) |

Demo: [`docs/demo/a13-floating-cart-bar.webm`](docs/demo/a13-floating-cart-bar.webm)

---

## A14 — Interactive cart screen

### What changed

- [`src/app/cart.tsx`](src/app/cart.tsx) replaces the placeholder with a `FlatList` of `cartItems`, using
  `keyExtractor={item => item.product.id}` (one row per product id).
- [`CartRow`](src/components/CartRow.tsx) is presentational. It receives a `CartItem` and callbacks, and
  shows the image, name, **package quantity**, **unit price**, **selected count**, **line total** and
  − / + / Remove buttons. It contains no cart logic of its own.
- New provider actions (pure helpers in [`cartUpdates.ts`](src/context/cartUpdates.ts)):
  - `removeFromCart(id)` → `filter` drops exactly that row (an unknown id is a no-op);
  - `clearCart()` → `[]`;
  - `lineTotal(item)` is shared by the row and `cartTotals`, so the two can't round differently.
- **Clear cart** asks for confirmation through [`src/lib/confirm.ts`](src/lib/confirm.ts): a
  two-button `Alert` on iOS/Android and `window.confirm` on web (react-native-web's `Alert.alert`
  does nothing, so without this Clear cart would be a silent no-op on web).
- Footer: total items + total amount from the same derived `cartTotals`.
- Empty state: when the last row goes (Remove, minus or Clear), the whole screen switches to
  "Your cart is empty" + **Start Shopping** (`router.dismissTo('/')`). It has no footer, no stale total
  and no checkout button.

### Acceptance

| Case | Exact-price test | In app (real prices) |
|---|---|---|
| ₹80 × 2 + ₹25 × 3 → 5 units, 2 rows, ₹235.00 | ✅ test 13 (lines ₹160.00 + ₹75.00) | ✅ Lab Record Book ₹120 × 2 + Chips ₹30 × 3 → **2 rows, 5 items, ₹330.00** (lines ₹240.00 / ₹90.00) |
| Remove the ₹80 row → ₹75.00 remains, nothing unrelated disappears | ✅ test 14 (the third row keeps its identity) | ✅ removing the ₹120 row → 1 row, `3 items · ₹90.00`, chips still 3 |
| Cancel Clear Cart → no change | — | ✅ the dialog "Clear cart? Remove all 3 items…" was dismissed → still 2 rows, `3 items · ₹108.00` |
| Confirm Clear Cart → empty screen, zero totals, hidden bar | ✅ test 15 | ✅ "Your cart is empty", no footer; Start Shopping → Home with **no bar** |
| Return to catalogue → cleared products show ADD | ✅ test 15 (`countOf` = 0) | ✅ Snacks: all 3 cards show ADD, no bar |
| Cart ↔ catalogue in sync after Back | — | ✅ chips 3 → minus in cart → Back: card shows `2`, bar `2 items ₹60.00` |

| Cart: 2 rows, ₹330 | Remove a row | Back: card + bar agree | Cleared → empty state | Catalogue shows ADD again |
|---|---|---|---|---|
| ![](docs/screenshots/a14-01-cart-two-rows-five-units.png) | ![](docs/screenshots/a14-02-remove-row.png) | ![](docs/screenshots/a14-03-back-in-sync.png) | ![](docs/screenshots/a14-04-cleared-empty-state.png) | ![](docs/screenshots/a14-05-catalogue-shows-add-again.png) |

Demo: [`docs/demo/a14-cart-screen.webm`](docs/demo/a14-cart-screen.webm)
