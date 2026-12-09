# CampusStore — Week 3: Supabase backend & live catalogue

This folder continues the CampusStore app from [`../assignment-1`](../assignment-1) (A1–A5)
and moves its catalogue into a Supabase (PostgreSQL) backend.

Milestones are tagged `assignment-6` … `assignment-10`.

## Run

```bash
npm install
npx expo start
```

---

## A6 — CampusStore database

**Supabase project:** my own development project (`ap-southeast-2`, PostgreSQL 17).
Data API is enabled for the `public` schema, new tables are **not** auto-exposed, and
automatic RLS is on.

### Schema — [`database/schema.sql`](database/schema.sql)

```text
category                                products
─────────────────────────               ───────────────────────────────────────────
id          bigint identity  PK  ◄──┐   id          bigint identity  PK
name        text  NOT NULL UNIQUE   │   name        text  NOT NULL
image       text  NOT NULL          │   image       text  NOT NULL
created_at  timestamptz default now └── category_id bigint NOT NULL  FK → category.id
                                        quantity    text  NOT NULL   (pack size)
                                        price       numeric(10,2) NOT NULL CHECK (price >= 0)
                                        created_at  timestamptz default now()
```

**Relationship: one-to-many.** One category has many products; each product belongs to
exactly one category through `products.category_id → category.id`.

- `NOT NULL` on `category_id` → no product without a category.
- The foreign key → a product cannot point at a category that doesn't exist (no orphans).
- `ON DELETE RESTRICT` → a category that still has products cannot be deleted.
- `price` is `numeric` (exact money arithmetic) with `CHECK (price >= 0)`; `quantity`
  is text because it is a description ("Pack of 6", "750 ml"), not a number we compute with.
- RLS is enabled on both tables and there are **no policies yet**, so no client role can
  read or write. Read-only policies arrive in A8.

### Controlled tests — [`database/a6_constraint_tests.sql`](database/a6_constraint_tests.sql)

Results: [`database/evidence/a6_constraint_tests.md`](database/evidence/a6_constraint_tests.md)

| Test | Result |
|---|---|
| Insert without id | ✅ identity generated `id = 1` |
| `name = null` | ❌ `23502` not-null violation |
| Duplicate category name | ❌ `23505` unique violation |
| `price = -5` | ❌ `23514` `products_price_check` |
| `category_id = 999999` | ❌ `23503` foreign key violation |
| Delete a category that still has products | ❌ `23503` still referenced |
| RLS enabled | ✅ both tables |

The app is unchanged at this milestone and still uses the local arrays from A5.
No passwords or keys are stored in this repository.

---

## A7 — Seed and query the campus catalogue

### Seed — [`database/seed.sql`](database/seed.sql) (batch SQL insertion)

- **6 categories:** Stationery, Snacks, Study Gear, Bottles & Sippers, Room Essentials, Campus Merch.
- **17 products**, at least 2 in every populated category. Snacks and Bottles & Sippers each
  have **3** (odd counts, used later for the grid layout cell). Campus Merch has **0**, a valid
  empty category for the app's empty state.
- Category IDs are **resolved by name** with a `JOIN` (`join public.category c on c.name = v.category_name`),
  so the seed never assumes sequential IDs.
- **No duplicate seeds:** categories use `ON CONFLICT (name) DO NOTHING`; products are inserted
  only `WHERE NOT EXISTS` a row with the same name in the same category. The seed was run twice
  and the counts did not change.
- Numeric prices, pack-size text, and HTTPS images (Unsplash photos). No temporary placeholder
  images are used in the seed.

| Category | id | Products |
|---|---|---|
| Stationery | 1 | 3 |
| Snacks | 2 | 3 |
| Study Gear | 3 | 4 |
| Bottles & Sippers | 4 | 3 |
| Room Essentials | 5 | 4 |
| Campus Merch | 6 | 0 |

### Manual Table Editor insertion

> **To do (student):** add one row by hand in Supabase → Table Editor → `products` → Insert row,
> and screenshot it for the submission:
> `name = Sticky Notes Cube`, `image = https://placehold.co/400x400/png?text=Sticky+Notes`
> (**temporary placeholder image**), `quantity = 400 sheets`, `price = 99`, `category_id = 1`.
> It is deliberately **not** in `seed.sql`, so re-running the seed never duplicates it.

### Query exercises — [`database/queries.sql`](database/queries.sql)

Full results: [`database/evidence/a7_query_results.md`](database/evidence/a7_query_results.md)

| # | Question | Technique | Result summary |
|---|---|---|---|
| Q1 | All categories / all products | `SELECT … ORDER BY id` | 6 categories, 17 products |
| Q2 | Products in Study Gear | `WHERE category_id = (subquery by name)` | 4 rows |
| Q3 | Name contains "bottle" (any case) | `ILIKE '%bottle%'` | Gym Shaker Bottle, Insulated Steel Bottle |
| Q4a | Price below ₹100 | `WHERE price < 100` | 5 rows (₹20 water … ₹85 notebook) |
| Q4b | Sort by price ascending | `ORDER BY price ASC` | ₹20 → ₹2499 |
| Q5 | Products with category names | `JOIN category` | 17 rows |
| Q6 | Products per category incl. empty | `LEFT JOIN … GROUP BY … COUNT(p.id)` | Campus Merch shows 0 |
| Q7 | Update one image | `UPDATE … WHERE name = … AND category_id = …` | exactly **1 row** (Ergonomic Desk Chair) changed, verified with a follow-up `SELECT` |

No destructive bulk updates were run. SQL files and evidence contain no credentials.
The app still uses the local arrays at this milestone.

---

## A8 — Secure and test the Data API

**Script:** [`database/permissions.sql`](database/permissions.sql) ·
**Evidence:** [`database/evidence/a8_api_tests.md`](database/evidence/a8_api_tests.md) ·
**Postman collection:** [`postman/CampusStore.postman_collection.json`](postman/CampusStore.postman_collection.json)

### Keys: what goes where

| Credential | In the mobile app? | Why |
|---|---|---|
| Project URL | ✅ yes | Just the API address. |
| Publishable key (`sb_publishable_…`) | ✅ yes | Identifies the project and makes requests run as the low-privilege `anon` role. What it can do is limited entirely by grants + RLS. |
| Secret / service-role key | ❌ never | Bypasses RLS and has full read/write. Anyone who unpacks the app bundle could rewrite prices or delete the catalogue. |
| Database password | ❌ never | Direct Postgres login as the owner, so it bypasses the API, grants and policies. |

### Three layers of protection

1. **Table exposure (Data API).** The Data API serves the `public` schema, which is what makes
   `/rest/v1/category` and `/rest/v1/products` reachable over HTTP. Auto-expose of new tables is off.
   Exposure says *the URL exists*; it says nothing about what is allowed.
2. **Operation privileges (GRANT).** `anon` and `authenticated` have only `SELECT` on both tables.
   With no `UPDATE`/`INSERT`/`DELETE` privilege, Postgres refuses a write before looking at any row
   (`42501 permission denied`).
3. **Row policies (RLS).** RLS is enabled. A single `FOR SELECT … USING (true)` policy per table
   decides *which rows* a permitted `SELECT` returns (all of them, because the catalogue is public).
   There are no write policies, so writes stay blocked even if a write privilege were granted by mistake.

A query in the SQL Editor runs as the `postgres` owner, so it proves nothing about public
access. That's why the tests below go through the HTTP API with the publishable key.

### Postman results (8 requests, 16 assertions, 0 failures)

| Test | Result |
|---|---|
| GET all categories | 200, 6 rows |
| GET all products | 200, 17 rows |
| GET `category_id=eq.3` | 200, only Study Gear |
| GET `price=lt.100&order=price.asc` | 200, ascending 20 → 85 |
| **PATCH** price (no-op) with guest key | **401 — `permission denied for table products`** |
| GET same product afterwards | price unchanged (20) |
| **POST** new product with guest key | **401 — denied** |

To run it in Postman: import the collection, create an environment from
[`postman/CampusStore.postman_environment.example.json`](postman/CampusStore.postman_environment.example.json),
fill in `baseUrl` and `apikey` (publishable key only), then run the collection.
No real keys are stored in the collection, the environment example or the evidence files.

---

## A9 — Expo SDK + live Home categories

### Setup

```bash
npm install                      # includes @supabase/supabase-js
cp .env.example .env             # then fill in:
# EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
# EXPO_PUBLIC_SUPABASE_KEY=<publishable key>   ← never the secret/service-role key
npx expo start --clear           # restart after editing .env
```

`.env` is git-ignored; only [`.env.example`](.env.example) (blank values) is committed.

### What changed

- [`utils/supabase.ts`](utils/supabase.ts) creates one client from `EXPO_PUBLIC_SUPABASE_URL` and
  `EXPO_PUBLIC_SUPABASE_KEY`. If either is missing it exports `supabase = null` plus a readable
  `supabaseConfigError` instead of crashing. Session persistence is off because there is no login.
- `Category` moved to [`src/types/category.ts`](src/types/category.ts) with a `CategoryRow` (DB shape,
  numeric `id`) and `toCategory()`, which normalizes `id` to a string for routing.
- **Home** (`src/app/(tabs)/index.tsx`) uses `useState` + `useEffect(..., [])` to fetch once per mount:
  `supabase.from('category').select('id, name, image').order('id')`. An `isActive` flag is cleared in the
  effect cleanup so a response that arrives after unmount never updates state.
- Four distinct UI states: **loading** (spinner), **error** (request or config message), **empty**
  ("No categories yet"), and **data** (the existing reusable `CategoryCard` grid). There is no silent
  fallback to the local array.
- Search preview, Clear button, tabs and `router.push('/category/[id]')` are unchanged.

### Known limitation (intermediate checkpoint)

The **category detail screen still uses the A5 local arrays** (`src/data/categories.ts`,
`src/data/products.ts`). Their IDs (`'1'`–`'6'`) were aligned with the seeded database IDs, so tapping
a live category opens the matching local screen. A10 replaces this with live product queries and deletes
the local files.

### Test evidence

| Scenario | How it was produced | Result |
|---|---|---|
| Live categories | Normal run against my Supabase project | 6 categories rendered from the DB |
| DB edit without source change | `update category set name = 'Snacks & Chai' where id = 2` → reload Home | New name shown; reverted afterwards |
| Empty catalogue | Temporarily set the category read policy to `using (false)` → API returns `[]` | "No categories yet"; policy restored to `using (true)` |
| Request error | Temporarily `revoke select on category from anon` | "Couldn't load categories — permission denied for table category"; grant restored |
| Missing config | Started Expo with blank `EXPO_PUBLIC_SUPABASE_*` | Readable setup message, no crash |
| Navigation | Type "lamp" → tap Study Gear | Opens `/category/3` with the Study Gear products |

| Live | Edited in DB | Empty | Request error | Missing config |
|---|---|---|---|---|
| ![](docs/screenshots/a9-01-live-categories.png) | ![](docs/screenshots/a9-02-db-edit-visible.png) | ![](docs/screenshots/a9-03-empty-catalogue.png) | ![](docs/screenshots/a9-04-request-error.png) | ![](docs/screenshots/a9-05-missing-config.png) |
