-- Tax-friendly organization: expense categories & expenses
-- Run after supabase/service-business-schema.sql (requires public.set_updated_at()).
-- Safe to re-run: IF NOT EXISTS / DROP IF EXISTS where practical.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- expense_categories
-- ---------------------------------------------------------------------------
create table if not exists public.expense_categories (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  name         text not null,
  description  text,
  is_default   boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint uq_expense_categories_user_name unique (user_id, name)
);

comment on table public.expense_categories is 'User-defined expense categories for organizational reporting (not tax advice).';

drop trigger if exists trg_expense_categories_set_updated_at on public.expense_categories;
create trigger trg_expense_categories_set_updated_at
before update on public.expense_categories
for each row
execute function public.set_updated_at();

alter table public.expense_categories enable row level security;

drop policy if exists "expense_categories_select_own" on public.expense_categories;
create policy "expense_categories_select_own" on public.expense_categories for select using (auth.uid() = user_id);
drop policy if exists "expense_categories_insert_own" on public.expense_categories;
create policy "expense_categories_insert_own" on public.expense_categories for insert with check (auth.uid() = user_id);
drop policy if exists "expense_categories_update_own" on public.expense_categories;
create policy "expense_categories_update_own" on public.expense_categories for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "expense_categories_delete_own" on public.expense_categories;
create policy "expense_categories_delete_own" on public.expense_categories for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- expenses
-- ---------------------------------------------------------------------------
create table if not exists public.expenses (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users(id) on delete cascade,
  expense_category_id  uuid references public.expense_categories(id) on delete set null,
  expense_date         date not null,
  vendor               text,
  description          text not null,
  amount               numeric(12, 2) not null,
  payment_method       text,
  receipt_url          text,
  notes                text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

comment on table public.expenses is 'Business expenses for export and summaries (not accounting system).';

drop trigger if exists trg_expenses_set_updated_at on public.expenses;
create trigger trg_expenses_set_updated_at
before update on public.expenses
for each row
execute function public.set_updated_at();

create index if not exists idx_expenses_user_id_expense_date on public.expenses(user_id, expense_date desc);
create index if not exists idx_expenses_user_id_category on public.expenses(user_id, expense_category_id);
create index if not exists idx_expenses_user_id_vendor on public.expenses(user_id, vendor);

alter table public.expenses enable row level security;

drop policy if exists "expenses_select_own" on public.expenses;
create policy "expenses_select_own" on public.expenses for select using (auth.uid() = user_id);
drop policy if exists "expenses_insert_own" on public.expenses;
create policy "expenses_insert_own" on public.expenses for insert with check (auth.uid() = user_id);
drop policy if exists "expenses_update_own" on public.expenses;
create policy "expenses_update_own" on public.expenses for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "expenses_delete_own" on public.expenses;
create policy "expenses_delete_own" on public.expenses for delete using (auth.uid() = user_id);

-- Helps labor cost reports by recorded-at timeframe
create index if not exists idx_job_labor_user_id_created_at on public.job_labor(user_id, created_at desc);
