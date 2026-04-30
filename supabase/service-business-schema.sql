-- Service Business Invoice & Job Tracker
-- Domain schema: customers, team, jobs, materials, labor, invoices (with line snapshots), payments.
--
-- Run in Supabase SQL Editor (after examples/sample-schema.sql if you use the items table).
-- All tenant data uses user_id + Row Level Security.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- customers
-- ---------------------------------------------------------------------------
create table if not exists public.customers (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  full_name   text not null,
  phone       text,
  email       text,
  address     text,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.customers is 'Service-business customers (scoped per authenticated user).';

drop trigger if exists trg_customers_set_updated_at on public.customers;
create trigger trg_customers_set_updated_at
before update on public.customers
for each row
execute function public.set_updated_at();

create index if not exists idx_customers_user_id_created_at on public.customers(user_id, created_at desc);

alter table public.customers enable row level security;

drop policy if exists "customers_select_own" on public.customers;
create policy "customers_select_own" on public.customers for select using (auth.uid() = user_id);
drop policy if exists "customers_insert_own" on public.customers;
create policy "customers_insert_own" on public.customers for insert with check (auth.uid() = user_id);
drop policy if exists "customers_update_own" on public.customers;
create policy "customers_update_own" on public.customers for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "customers_delete_own" on public.customers;
create policy "customers_delete_own" on public.customers for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- team_members
-- ---------------------------------------------------------------------------
create table if not exists public.team_members (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  full_name    text not null,
  role         text,
  hourly_rate  numeric(12, 2) not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.team_members is 'Employees or contractors who perform job labor.';

drop trigger if exists trg_team_members_set_updated_at on public.team_members;
create trigger trg_team_members_set_updated_at
before update on public.team_members
for each row
execute function public.set_updated_at();

create index if not exists idx_team_members_user_id_created_at on public.team_members(user_id, created_at desc);
create index if not exists idx_team_members_user_id_is_active on public.team_members(user_id, is_active);

alter table public.team_members enable row level security;

drop policy if exists "team_members_select_own" on public.team_members;
create policy "team_members_select_own" on public.team_members for select using (auth.uid() = user_id);
drop policy if exists "team_members_insert_own" on public.team_members;
create policy "team_members_insert_own" on public.team_members for insert with check (auth.uid() = user_id);
drop policy if exists "team_members_update_own" on public.team_members;
create policy "team_members_update_own" on public.team_members for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "team_members_delete_own" on public.team_members;
create policy "team_members_delete_own" on public.team_members for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- jobs
-- ---------------------------------------------------------------------------
create table if not exists public.jobs (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  customer_id     uuid not null references public.customers(id) on delete restrict,
  title           text not null,
  description     text,
  status          text not null default 'pending',
  start_date      date,
  completed_date  date,
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint chk_jobs_status check (status in ('pending', 'in_progress', 'completed', 'cancelled'))
);

comment on table public.jobs is 'Work orders / jobs linked to a customer.';

drop trigger if exists trg_jobs_set_updated_at on public.jobs;
create trigger trg_jobs_set_updated_at
before update on public.jobs
for each row
execute function public.set_updated_at();

create index if not exists idx_jobs_user_id_created_at on public.jobs(user_id, created_at desc);
create index if not exists idx_jobs_user_id_status on public.jobs(user_id, status);
create index if not exists idx_jobs_customer_id on public.jobs(customer_id);

alter table public.jobs enable row level security;

drop policy if exists "jobs_select_own" on public.jobs;
create policy "jobs_select_own" on public.jobs for select using (auth.uid() = user_id);
drop policy if exists "jobs_insert_own" on public.jobs;
create policy "jobs_insert_own" on public.jobs for insert with check (auth.uid() = user_id);
drop policy if exists "jobs_update_own" on public.jobs;
create policy "jobs_update_own" on public.jobs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "jobs_delete_own" on public.jobs;
create policy "jobs_delete_own" on public.jobs for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- job_materials
-- ---------------------------------------------------------------------------
create table if not exists public.job_materials (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  job_id       uuid not null references public.jobs(id) on delete cascade,
  name         text not null,
  quantity     numeric(14, 4) not null default 1,
  unit_cost    numeric(12, 2) not null default 0,
  unit_price   numeric(12, 2) not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.job_materials is 'Materials / parts attached to a job (billing inputs).';

drop trigger if exists trg_job_materials_set_updated_at on public.job_materials;
create trigger trg_job_materials_set_updated_at
before update on public.job_materials
for each row
execute function public.set_updated_at();

create index if not exists idx_job_materials_job_id on public.job_materials(job_id);
create index if not exists idx_job_materials_user_id on public.job_materials(user_id);

alter table public.job_materials enable row level security;

drop policy if exists "job_materials_select_own" on public.job_materials;
create policy "job_materials_select_own" on public.job_materials for select using (auth.uid() = user_id);
drop policy if exists "job_materials_insert_own" on public.job_materials;
create policy "job_materials_insert_own" on public.job_materials for insert with check (auth.uid() = user_id);
drop policy if exists "job_materials_update_own" on public.job_materials;
create policy "job_materials_update_own" on public.job_materials for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "job_materials_delete_own" on public.job_materials;
create policy "job_materials_delete_own" on public.job_materials for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- job_labor
-- ---------------------------------------------------------------------------
create table if not exists public.job_labor (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  job_id           uuid not null references public.jobs(id) on delete cascade,
  team_member_id   uuid not null references public.team_members(id) on delete restrict,
  description      text,
  hours            numeric(14, 4) not null default 0,
  hourly_rate      numeric(12, 2) not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

comment on table public.job_labor is 'Labor lines attached to a job.';

drop trigger if exists trg_job_labor_set_updated_at on public.job_labor;
create trigger trg_job_labor_set_updated_at
before update on public.job_labor
for each row
execute function public.set_updated_at();

create index if not exists idx_job_labor_job_id on public.job_labor(job_id);
create index if not exists idx_job_labor_user_id on public.job_labor(user_id);
create index if not exists idx_job_labor_team_member_id on public.job_labor(team_member_id);

alter table public.job_labor enable row level security;

drop policy if exists "job_labor_select_own" on public.job_labor;
create policy "job_labor_select_own" on public.job_labor for select using (auth.uid() = user_id);
drop policy if exists "job_labor_insert_own" on public.job_labor;
create policy "job_labor_insert_own" on public.job_labor for insert with check (auth.uid() = user_id);
drop policy if exists "job_labor_update_own" on public.job_labor;
create policy "job_labor_update_own" on public.job_labor for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "job_labor_delete_own" on public.job_labor;
create policy "job_labor_delete_own" on public.job_labor for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- invoices
-- ---------------------------------------------------------------------------
create table if not exists public.invoices (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  invoice_number   text not null,
  customer_id      uuid not null references public.customers(id) on delete restrict,
  job_id           uuid not null references public.jobs(id) on delete restrict,
  status           text not null default 'draft',
  issue_date       date not null default (timezone('utc', now()))::date,
  due_date         date,
  subtotal         numeric(12, 2) not null default 0,
  tax_rate         numeric(7, 4) not null default 0,
  tax_total        numeric(12, 2) not null default 0,
  discount_total   numeric(12, 2) not null default 0,
  total            numeric(12, 2) not null default 0,
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint chk_invoices_status check (status in ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
  constraint uq_invoices_user_invoice_number unique (user_id, invoice_number)
);

comment on table public.invoices is 'Invoices for a job; snapshot lines preserve printed totals.';

drop trigger if exists trg_invoices_set_updated_at on public.invoices;
create trigger trg_invoices_set_updated_at
before update on public.invoices
for each row
execute function public.set_updated_at();

create index if not exists idx_invoices_user_id_created_at on public.invoices(user_id, created_at desc);
create index if not exists idx_invoices_user_id_status on public.invoices(user_id, status);
create index if not exists idx_invoices_job_id on public.invoices(job_id);
create index if not exists idx_invoices_customer_id on public.invoices(customer_id);

alter table public.invoices enable row level security;

drop policy if exists "invoices_select_own" on public.invoices;
create policy "invoices_select_own" on public.invoices for select using (auth.uid() = user_id);
drop policy if exists "invoices_insert_own" on public.invoices;
create policy "invoices_insert_own" on public.invoices for insert with check (auth.uid() = user_id);
drop policy if exists "invoices_update_own" on public.invoices;
create policy "invoices_update_own" on public.invoices for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "invoices_delete_own" on public.invoices;
create policy "invoices_delete_own" on public.invoices for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- invoice_material_lines
-- ---------------------------------------------------------------------------
create table if not exists public.invoice_material_lines (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  invoice_id   uuid not null references public.invoices(id) on delete cascade,
  sort_order   integer not null default 0,
  name         text not null,
  quantity     numeric(14, 4) not null default 1,
  unit_cost    numeric(12, 2) not null default 0,
  unit_price   numeric(12, 2) not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.invoice_material_lines is 'Snapshot of materials on an invoice.';

drop trigger if exists trg_invoice_material_lines_set_updated_at on public.invoice_material_lines;
create trigger trg_invoice_material_lines_set_updated_at
before update on public.invoice_material_lines
for each row
execute function public.set_updated_at();

create index if not exists idx_invoice_material_lines_invoice_id on public.invoice_material_lines(invoice_id);

alter table public.invoice_material_lines enable row level security;

drop policy if exists "invoice_material_lines_select_own" on public.invoice_material_lines;
create policy "invoice_material_lines_select_own" on public.invoice_material_lines for select using (auth.uid() = user_id);
drop policy if exists "invoice_material_lines_insert_own" on public.invoice_material_lines;
create policy "invoice_material_lines_insert_own" on public.invoice_material_lines for insert with check (auth.uid() = user_id);
drop policy if exists "invoice_material_lines_update_own" on public.invoice_material_lines;
create policy "invoice_material_lines_update_own" on public.invoice_material_lines for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "invoice_material_lines_delete_own" on public.invoice_material_lines;
create policy "invoice_material_lines_delete_own" on public.invoice_material_lines for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- invoice_labor_lines
-- ---------------------------------------------------------------------------
create table if not exists public.invoice_labor_lines (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users(id) on delete cascade,
  invoice_id         uuid not null references public.invoices(id) on delete cascade,
  sort_order         integer not null default 0,
  team_member_name   text not null,
  description        text,
  hours              numeric(14, 4) not null default 0,
  hourly_rate        numeric(12, 2) not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

comment on table public.invoice_labor_lines is 'Snapshot of labor on an invoice.';

drop trigger if exists trg_invoice_labor_lines_set_updated_at on public.invoice_labor_lines;
create trigger trg_invoice_labor_lines_set_updated_at
before update on public.invoice_labor_lines
for each row
execute function public.set_updated_at();

create index if not exists idx_invoice_labor_lines_invoice_id on public.invoice_labor_lines(invoice_id);

alter table public.invoice_labor_lines enable row level security;

drop policy if exists "invoice_labor_lines_select_own" on public.invoice_labor_lines;
create policy "invoice_labor_lines_select_own" on public.invoice_labor_lines for select using (auth.uid() = user_id);
drop policy if exists "invoice_labor_lines_insert_own" on public.invoice_labor_lines;
create policy "invoice_labor_lines_insert_own" on public.invoice_labor_lines for insert with check (auth.uid() = user_id);
drop policy if exists "invoice_labor_lines_update_own" on public.invoice_labor_lines;
create policy "invoice_labor_lines_update_own" on public.invoice_labor_lines for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "invoice_labor_lines_delete_own" on public.invoice_labor_lines;
create policy "invoice_labor_lines_delete_own" on public.invoice_labor_lines for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- payments
-- ---------------------------------------------------------------------------
create table if not exists public.payments (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  invoice_id       uuid not null references public.invoices(id) on delete cascade,
  amount           numeric(12, 2) not null,
  payment_date     date not null default (timezone('utc', now()))::date,
  payment_method   text,
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

comment on table public.payments is 'Payments recorded against an invoice.';

drop trigger if exists trg_payments_set_updated_at on public.payments;
create trigger trg_payments_set_updated_at
before update on public.payments
for each row
execute function public.set_updated_at();

create index if not exists idx_payments_invoice_id on public.payments(invoice_id);
create index if not exists idx_payments_user_id_payment_date on public.payments(user_id, payment_date desc);

alter table public.payments enable row level security;

drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own" on public.payments for select using (auth.uid() = user_id);
drop policy if exists "payments_insert_own" on public.payments;
create policy "payments_insert_own" on public.payments for insert with check (auth.uid() = user_id);
drop policy if exists "payments_update_own" on public.payments;
create policy "payments_update_own" on public.payments for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "payments_delete_own" on public.payments;
create policy "payments_delete_own" on public.payments for delete using (auth.uid() = user_id);
