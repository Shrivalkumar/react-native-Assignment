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

---

## A15 — Complete and harden the shopping flow

### State shape and action contracts

```ts
// src/types/cart.ts
type CartItem = { product: Product; count: number };
//   product.quantity = PACKAGE size from the catalogue ("Pack of 6", "750 ml") – never changes
//   count            = how many packages the shopper SELECTED (1, 2, 3 …)

// src/context/CartContext.tsx  –  useState<CartItem[]>([]) is the ONLY cart state
```

| Action | Contract |
|---|---|
| `addToCart(product)` | If `product.id` is not in the cart, append `{ product, count: 1 }`; otherwise that row gets `count + 1`. Uses a functional update. |
| `decrementQuantity(id)` | `count - 1`; at 1 the row is **filtered out**. An unknown id → the same array (no-op). |
| `removeFromCart(id)` | Drops that row whatever its count; an unknown id → no-op. |
| `clearCart()` | `[]`. The UI asks for confirmation first. |
| `getProductCount(id)` | The row's `count`, or `0`. |
| `totalItems`, `totalAmount` | **Derived** on each render by `cartTotals()` (`reduce` over `count` and `price × count` in paise). They are never stored. |

**One product id traced through the app:** `ProductCard` (reads `getProductCount(id)`, calls
`addToCart` / `decrementQuantity`) → `CartContext` (`setCartItems(prev => …)`) → `FloatingCartBar`
(`totalItems`/`totalAmount`) → `CartScreen` (`cartItems` rows + the same totals). No screen holds a
copy of any cart value, so the four surfaces can't drift apart.

**Why the cart resets after a cold restart:** the basket lives only in React state inside
`CartProvider`. Closing the app (or reloading the web page) destroys the JS runtime and its memory, and
the provider starts again from `[]`. Nothing is written to AsyncStorage or the database. That is
intentional at this stage: cart persistence is out of scope, and cart actions never touch Supabase
(the regression run saw only `GET` requests).

```text
                   ┌──────────── CartProvider (wraps root Stack, src/app/_layout.tsx) ────────────┐
                   │ cartItems: CartItem[]     totals = cartTotals(cartItems)  (derived)         │
                   └──────┬──────────────────┬─────────────────────┬──────────────────────────────┘
      add/decrement       │                  │ totals              │ rows + totals + remove/clear
   ┌──────────────────────┴───┐   ┌──────────┴─────────┐   ┌───────┴──────────┐
   │ ProductCard (Home→cat.)  │   │ FloatingCartBar    │──►│ /cart CartScreen │
   └──────────────────────────┘   │ (Home + category)  │   └──────────────────┘
                                  └────────────────────┘
```

### Bug fixed: no way to recover from a network failure

**Reproduce (before):** open a category with Supabase unreachable (Playwright aborts every
`/rest/v1/*` request). supabase-js retries 4 times, and after ~8 s the screen shows
`Couldn't load this category — TypeError: Failed to fetch`. The only button is "Back to Home", so even
after the connection returns the shopper has to leave the screen, and the raw `TypeError` text means
nothing to a student.

**Fix:**
- A **Retry** button on both the category and Home error states. It bumps an `attempt` counter that is
  in the fetch effect's dependency list, so the same request runs again (stale data is still cleared
  first, and the `isActive` cleanup still applies).
- [`src/lib/errors.ts`](src/lib/errors.ts) maps fetch-level failures to "You appear to be offline or the
  store server is unreachable…" but keeps real database errors (e.g. `permission denied for table products`)
  word for word, so the A10 request-error case is still distinguishable.

**Verified (after):** offline → friendly message + Retry; requests unblocked → Retry → "3 items on the
shelf". The basket was kept the whole time (`1 item, ₹60.00`).

A bug I also found and fixed earlier (A14): `Alert.alert` does nothing on react-native-web, so a plain
Alert-based Clear-cart confirmation would never fire on web → [`src/lib/confirm.ts`](src/lib/confirm.ts).

### Regression matrix (observed 2026-12-28, web build + iOS simulator)

| # | Scenario | Expected | Observed |
|---|---|---|---|
| 1 | Notebook ₹85 ×2 (Stationery) → Noodles ₹48 (Snacks) → Water ₹20 ×3 (Bottles) | One basket across 3 categories | Bar: ₹170.00 → ₹218.00 → **6 items ₹278.00** ✅ |
| 2 | Same moment on all four surfaces | Agree | Water card `3`; category bar, Home bar and cart footer all `6 items ₹278.00`; lines ₹170 / ₹48 / ₹60 ✅ |
| 3 | In cart: notebook −1, remove Noodles | Totals update everywhere | Footer `4 items ₹145.00`; Home bar `4 items ₹145.00`; Noodles card back to ADD ✅ |
| 4 | Clear (confirm) → re-add cookies | Bar hides, then re-adding works | Bar `HIDDEN` → `1 item ₹60.00` ✅ |
| 5 | Valid empty category (Campus Merch) | Empty message, not an error | "0 items on the shelf · Shelf is empty for now" ✅ |
| 6 | `/category/999` | Not-found screen | "404 · Category not found" ✅ |
| 7 | Supabase unreachable | Distinct network error, no mock products | "Couldn't load this category / You appear to be offline…" + Retry ✅ (Home: "Couldn't load categories") |
| 8 | Retry after reconnecting | Recovers, keeps basket | Products load; bar still `1 item ₹60.00` ✅ |
| 9 | Reload page (cold restart) | Cart resets (documented) | Bar `HIDDEN` after reload ✅ |
| 10 | Cold deep link `/cart` → Start Shopping | Empty state; no back stack needed | "Your cart is empty" → `replace('/')` → Home ✅ |
| 11 | Requests made by cart actions | No database writes | Whole flow: `{"GET": 16}`, zero POST/PATCH/DELETE ✅ |
| 12 | Odd (3) and even (4) catalogue sizes, 320 px width | Equal cards, controls fit | Layout cell keeps the last card half-width; stepper wraps under the price at 320 px ✅ |
| 13 | iOS simulator (Expo Go): Home, Bottles (odd count), empty `/cart` | Renders, no provider error | ✅ screenshots `ios-a15-*` |
| 14 | `npx tsc --noEmit` | No errors | ✅ clean |
| 15 | `npm run test:cart` | All pass | ✅ 15 / 15 |

### Accessibility / quality audit

- Every control has a label: `Add|Increase|Decrease <name>`, `Remove <name> from cart`, `Clear cart`,
  `Start shopping`, `View cart, N items, total ₹X`, `Retry loading …`, `Back to Home`. Counts are announced as
  `"<n> <name> in cart"`. Small buttons get `hitSlop`.
- List keys: products `item.id`, cart rows `item.product.id`, layout filler `'layout-cell'`.
- Safe areas: the bar sits at the bottom inset (+ tab bar on Home); scroll content reserves
  `FLOATING_BAR_SPACE` only while the bar is visible; the cart footer is inside a bottom-edge `SafeAreaView`.
- Money is always `₹x.xx` on cart surfaces; catalogue cards keep the shelf-label style `₹60`.

### Screenshots

| 3 categories → bar | Cart agrees | Re-add after clear | Valid empty category | Invalid category | Offline + Retry | Retry recovered |
|---|---|---|---|---|---|---|
| ![](docs/screenshots/a15-01-three-categories-bar.png) | ![](docs/screenshots/a15-02-cart-agrees.png) | ![](docs/screenshots/a15-03-readd-after-clear.png) | ![](docs/screenshots/a15-04-valid-empty-category.png) | ![](docs/screenshots/a15-05-invalid-category.png) | ![](docs/screenshots/a15-06-network-error-with-retry.png) | ![](docs/screenshots/a15-07-retry-recovers-basket-kept.png) |

| iOS Home | iOS odd-count category | iOS empty cart |
|---|---|---|
| ![](docs/screenshots/ios-a15-home.png) | ![](docs/screenshots/ios-a15-category-odd-count.png) | ![](docs/screenshots/ios-a15-cart-empty.png) |

Final demo (longer): [`docs/demo/a15-full-shopping-flow.webm`](docs/demo/a15-full-shopping-flow.webm)

### Known limitations

- Cart prices are taken when a product is added. If the store changes a price in Supabase, rows
  already in the cart keep the old price until they are removed and added again.
- iOS evidence is limited to screens reachable by deep link (no tap automation on the simulator); the
  interactive flows were run on the web build.
