-- React + Supabase Starter Kit
-- Sample schema for the built-in flexible list manager (table: items).
--
-- Columns are intentionally generic so buyers can use this for tasks, bills,
-- inventory, client records, assets, or any list-shaped data without renaming
-- the table. status / category / priority are free-text so each buyer can
-- pick their own vocabulary (e.g. "todo|done", "paid|unpaid", "in stock").
--
-- Safe to re-run on existing projects: every block uses IF NOT EXISTS.

-- Required extension for UUID generation.
create extension if not exists pgcrypto;

-- Core table used by src/features/items
create table if not exists public.items (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null,
  description text,
  status      text,
  category    text,
  priority    text,
  due_date    date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.items is 'Generic list manager table for starter kit buyers (tasks, bills, inventory, clients, assets, etc.).';

-- Idempotent column adds for buyers upgrading an older schema.
alter table public.items add column if not exists status   text;
alter table public.items add column if not exists category text;
alter table public.items add column if not exists priority text;
alter table public.items add column if not exists due_date date;

-- Keep updated_at current without client-side complexity.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_items_set_updated_at on public.items;
create trigger trg_items_set_updated_at
before update on public.items
for each row
execute function public.set_updated_at();

-- Helpful indexes for common list queries.
create index if not exists idx_items_user_id_created_at on public.items(user_id, created_at desc);
create index if not exists idx_items_user_id_due_date   on public.items(user_id, due_date);

-- Row Level Security
alter table public.items enable row level security;

drop policy if exists "items_select_own" on public.items;
create policy "items_select_own"
on public.items
for select
using (auth.uid() = user_id);

drop policy if exists "items_insert_own" on public.items;
create policy "items_insert_own"
on public.items
for insert
with check (auth.uid() = user_id);

drop policy if exists "items_update_own" on public.items;
create policy "items_update_own"
on public.items
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "items_delete_own" on public.items;
create policy "items_delete_own"
on public.items
for delete
using (auth.uid() = user_id);
