-- CampusStore — Assignment 6 controlled constraint tests.
-- Run one statement at a time. Expected result is noted above each statement.
-- Results captured on 2026-12-09 are in database/evidence/a6_constraint_tests.md.

-- T1 (succeeds): identity generates the id
insert into public.category (name, image) values ('__test_category', 'https://example.com/t.jpg') returning id, name, created_at;

-- T2 (fails 23502): name is NOT NULL
insert into public.category (name, image) values (null, 'https://example.com/t.jpg');

-- T3 (fails 23505): name is UNIQUE
insert into public.category (name, image) values ('__test_category', 'https://example.com/t.jpg');

-- T4 (fails 23514): price must be >= 0
insert into public.products (name, image, quantity, price, category_id)
select 'Bad price', 'https://example.com/p.jpg', '1 unit', -5, id from public.category where name = '__test_category';

-- T5 (fails 23503): category_id must reference an existing category
insert into public.products (name, image, quantity, price, category_id)
values ('Orphan', 'https://example.com/p.jpg', '1 unit', 10, 999999);

-- T6 (succeeds): a valid product
insert into public.products (name, image, quantity, price, category_id)
select 'Valid test item', 'https://example.com/p.jpg', '1 unit', 10, id from public.category where name = '__test_category'
returning id, price, category_id;

-- T7 (fails 23503): ON DELETE RESTRICT blocks deleting a category that still has products
delete from public.category where name = '__test_category';

-- RLS check (both true)
select relname, relrowsecurity from pg_class
where oid in ('public.category'::regclass, 'public.products'::regclass);

-- Cleanup: remove the test rows (product first, then category) and, because the
-- tables are empty again, restart identity so the real seed starts at id 1.
delete from public.products where name = 'Valid test item';
delete from public.category where name = '__test_category';
truncate public.products, public.category restart identity;
