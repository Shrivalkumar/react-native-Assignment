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
