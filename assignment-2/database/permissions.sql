-- CampusStore — Assignment 8: read-only public catalogue.
-- Three separate layers decide what a client using the publishable key can do:
--   1. Exposure  — the Data API serves the `public` schema (Project Settings → Data API).
--   2. Privileges (GRANT) — which operations a role may attempt on a table.
--   3. Row policies (RLS) — which rows an allowed operation can actually see.
-- Re-runnable: revokes are idempotent and policies are dropped-if-exists before creation.

-- 1) Schema usage so the API roles can resolve public.* objects
grant usage on schema public to anon, authenticated;

-- 2) Privileges: start from nothing, then allow SELECT only.
revoke all on table public.category from anon, authenticated;
revoke all on table public.products  from anon, authenticated;
grant select on table public.category to anon, authenticated;
grant select on table public.products  to anon, authenticated;

-- No sequence access either: clients can never generate new ids.
revoke all on sequence public.category_id_seq from anon, authenticated;
revoke all on sequence public.products_id_seq  from anon, authenticated;

-- 3) RLS stays enabled; one SELECT policy per table. There are no INSERT/UPDATE/DELETE
--    policies, so even if a write privilege were granted by mistake, RLS would still block it.
alter table public.category enable row level security;
alter table public.products  enable row level security;

drop policy if exists "Public can read categories" on public.category;
create policy "Public can read categories"
  on public.category for select
  to anon, authenticated
  using (true);   -- every category row is intentionally public catalogue data

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  to anon, authenticated
  using (true);   -- schema has no is_available column, so all product rows are public

-- Verification queries (results in database/evidence/a8_api_tests.md)
-- select table_name, grantee, string_agg(privilege_type, ', ' order by privilege_type)
--   from information_schema.role_table_grants
--  where table_schema = 'public' and grantee in ('anon', 'authenticated')
--  group by 1, 2 order by 1, 2;
-- select tablename, policyname, roles, cmd, qual from pg_policies where schemaname = 'public';
-- select relname, relrowsecurity from pg_class where oid in ('public.category'::regclass, 'public.products'::regclass);
