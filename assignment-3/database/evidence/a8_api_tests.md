# A8 — Data API security evidence (2026-12-09, own Supabase dev project)

Project URL and key are redacted (`<project-ref>`). Only the **publishable** key was used for API calls.

## Privileges (after `database/permissions.sql`)

```sql
select table_name, grantee, string_agg(privilege_type, ', ' order by privilege_type)
  from information_schema.role_table_grants
 where table_schema = 'public' and grantee in ('anon', 'authenticated')
 group by 1, 2 order by 1, 2;
```

| table_name | grantee | privileges |
|---|---|---|
| category | anon | SELECT |
| category | authenticated | SELECT |
| products | anon | SELECT |
| products | authenticated | SELECT |

Before the script, both roles also held `REFERENCES, TRIGGER, TRUNCATE` from the project's
default privileges. `revoke all` removed them, leaving only `SELECT`.

## Policies

Checked `pg_policies` first: there were **no existing policies**, so nothing was duplicated.

| table | policy | roles | cmd | using |
|---|---|---|---|---|
| category | Public can read categories | {anon,authenticated} | SELECT | true |
| products | Public can read products | {anon,authenticated} | SELECT | true |

## RLS

| table | relrowsecurity |
|---|---|
| category | true |
| products | true |

## Postman (Newman) run

Collection: [`postman/CampusStore.postman_collection.json`](../../postman/CampusStore.postman_collection.json),
run with `newman run … --env-var baseUrl=… --env-var apikey=<publishable key>`.
Full output: [`a8_newman_run.txt`](a8_newman_run.txt). **8 requests, 16 assertions, 0 failures.**

| # | Request | Status | Result |
|---|---|---|---|
| 1 | `GET /rest/v1/category?select=id,name,image&order=id.asc` | 200 | 6 categories |
| 2 | `GET /rest/v1/products?select=…&order=id.asc` | 200 | 17 products |
| 3 | `GET /rest/v1/products?category_id=eq.3` | 200 | only Study Gear (4 rows) |
| 4 | `GET /rest/v1/products?price=lt.100&order=price.asc` | 200 | 20, 30, 48, 60, 85 |
| 5 | `GET /rest/v1/products?id=eq.12` (before) | 200 | Packaged Drinking Water — 20 |
| 6 | `PATCH /rest/v1/products?id=eq.12` body `{"price":20}` (no-op) | **401** | `42501 permission denied for table products` |
| 7 | `GET /rest/v1/products?id=eq.12` (after) | 200 | still 20 — unchanged |
| 8 | `POST /rest/v1/products` | **401** | `42501 permission denied for table products` |

The schema has no `is_available` column, so the "temporarily disabled product" test does not apply.
