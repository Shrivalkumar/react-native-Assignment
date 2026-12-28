-- CampusStore — Assignment 6 schema
-- Run once in the Supabase SQL Editor (or via the CLI). Re-running is safe:
-- tables are only created if they do not already exist.

-- One category has many products (one-to-many).
create table if not exists public.category (
  id         bigint generated always as identity primary key,
  name       text        not null unique,
  image      text        not null,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id          bigint generated always as identity primary key,
  name        text          not null,
  image       text          not null,
  quantity    text          not null,             -- pack size, e.g. "Pack of 6"
  price       numeric(10,2) not null check (price >= 0),
  category_id bigint        not null
              references public.category (id)
              on delete restrict,                  -- cannot delete a category that still has products
  created_at  timestamptz   not null default now()
);

-- Speeds up "products in this category" lookups used by the app.
create index if not exists products_category_id_idx on public.products (category_id);

-- Row Level Security: on for both tables. No policies yet => no client can read or write.
-- Read-only SELECT policies are added in database/permissions.sql (Assignment 8).
alter table public.category enable row level security;
alter table public.products  enable row level security;
