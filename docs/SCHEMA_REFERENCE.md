# SCHEMA REFERENCE

This file is the database source of truth for this repo.

If you change Supabase tables, columns, relationships, or RLS policies, update this file in the same commit.

## Conventions

- Database naming: `snake_case`
- TypeScript naming: keep DB field names unchanged in data types for clarity
- Primary keys: UUID (`gen_random_uuid()`)
- Ownership pattern: `user_id` references `auth.users(id)`
- Timestamps: `created_at` and `updated_at` (`timestamptz`)

## Table Template (copy for new resources)

### `your_table_name`

Purpose: one-line summary of what this table stores.

#### Columns


| Column  | Type | Nullable | Default           | Notes               |
| ------- | ---- | -------- | ----------------- | ------------------- |
| id      | uuid | no       | gen_random_uuid() | primary key         |
| user_id | uuid | no       | none              | FK -> auth.users.id |


#### Relationships

- `your_table_name.user_id` -> `auth.users.id` (many records belong to one user)

#### RLS

- Enabled: yes/no
- Policies:
  - `your_table_select_own` (SELECT): users can read only their rows.
  - `your_table_insert_own` (INSERT): inserted rows must belong to `auth.uid()`.
  - `your_table_update_own` (UPDATE): users can update only their rows.
  - `your_table_delete_own` (DELETE): users can delete only their rows.

#### Indexes

- Add indexes for your most common filters/sorts.

## Built-in Example: `items`

Purpose: backing table for the built-in flexible list manager. Generic enough to use for tasks, bills, inventory, client records, assets, or any list-shaped data without renaming the table.

### Columns


| Column      | Type        | Nullable | Default           | Notes                                     |
| ----------- | ----------- | -------- | ----------------- | ----------------------------------------- |
| id          | uuid        | no       | gen_random_uuid() | primary key                               |
| user_id     | uuid        | no       | none              | FK -> auth.users.id                       |
| title       | text        | no       | none              | row title (only required field)           |
| description | text        | yes      | null              | optional details                          |
| status      | text        | yes      | null              | free-text, e.g. todo / unpaid / in stock  |
| category    | text        | yes      | null              | free-text, e.g. Tasks / Bills / Clients   |
| priority    | text        | yes      | null              | free-text, e.g. low / medium / high       |
| due_date    | date        | yes      | null              | optional ISO date (YYYY-MM-DD)            |
| created_at  | timestamptz | no       | now()             | creation timestamp                        |
| updated_at  | timestamptz | no       | now()             | maintained by trigger                     |


Notes:

- `status`, `category`, and `priority` are intentionally free-text so each buyer can pick their own vocabulary. The form ships with `<datalist>` autocomplete suggestions but accepts any string.
- All four optional fields can be left null; the list page renders an em-dash for empty cells.

### Relationships

- One user can have many items.
- `items.user_id` -> `auth.users.id` with `on delete cascade`.

### RLS

- Enabled: yes
- Policies:
  - `items_select_own` (SELECT): `using (auth.uid() = user_id)`
  - `items_insert_own` (INSERT): `with check (auth.uid() = user_id)`
  - `items_update_own` (UPDATE): `using (auth.uid() = user_id) with check (auth.uid() = user_id)`
  - `items_delete_own` (DELETE): `using (auth.uid() = user_id)`

### Indexes

- `idx_items_user_id_created_at` on `(user_id, created_at desc)` for default user-scoped list ordering.
- `idx_items_user_id_due_date` on `(user_id, due_date)` for buyers who later sort or filter by due date.

## Policy Notes

- Keep policy names descriptive and table-specific.
- If you add admin access patterns, document exceptions clearly here.
- Keep this file synchronized with SQL in `examples/`.

## Service Business domain (invoice & job tracker)

Purpose: generic **service-business** workflow — customers, **jobs / work orders**, **materials**, **team members**, **invoices** (with **snapshot line tables**), and **payments**. All rows include `user_id` for tenant isolation.

See executable DDL in [`supabase/service-business-schema.sql`](../supabase/service-business-schema.sql). Tax-friendly expense/category DDL: [`supabase/service-business-tax-reports.sql`](../supabase/service-business-tax-reports.sql). Demo inserts: [`examples/service-business-seed.sql`](../examples/service-business-seed.sql).

### `customers`

| Column     | Type        | Nullable | Default           | Notes |
| ---------- | ----------- | -------- | ----------------- | ----- |
| id         | uuid        | no       | gen_random_uuid() | PK |
| user_id    | uuid        | no       | none              | FK → auth.users |
| full_name  | text        | no       | none              | |
| phone      | text        | yes      | null              | |
| email      | text        | yes      | null              | |
| address    | text        | yes      | null              | |
| notes      | text        | yes      | null              | |
| created_at | timestamptz | no       | now()             | |
| updated_at | timestamptz | no       | now()             | trigger |

Relationships: `customers.user_id` → `auth.users` (cascade). Referenced by `jobs.customer_id` (**restrict** on delete).

RLS: `customers_select_own`, `customers_insert_own`, `customers_update_own`, `customers_delete_own` — `auth.uid() = user_id`.

Indexes: `idx_customers_user_id_created_at`.

### `team_members`

| Column       | Type          | Nullable | Default | Notes |
| ------------ | ------------- | -------- | ------- | ----- |
| id           | uuid          | no       | gen_random_uuid() | PK |
| user_id      | uuid          | no       | none | FK → auth.users |
| full_name    | text          | no       | none | |
| role         | text          | yes      | null | |
| hourly_rate  | numeric(12,2) | no       | 0 | |
| is_active    | boolean       | no       | true | |
| created_at   | timestamptz   | no       | now() | |
| updated_at   | timestamptz   | no       | now() | trigger |

RLS: `team_members_*_own`. Indexes: `idx_team_members_user_id_created_at`, `idx_team_members_user_id_is_active`.

Referenced by `job_labor.team_member_id` (**restrict** on delete).

### `jobs`

| Column         | Type        | Nullable | Default | Notes |
| -------------- | ----------- | -------- | ------- | ----- |
| id             | uuid        | no       | gen_random_uuid() | PK |
| user_id        | uuid        | no       | none | FK → auth.users |
| customer_id    | uuid        | no       | none | FK → customers |
| title          | text        | no       | none | |
| description    | text        | yes      | null | |
| status         | text        | no       | pending | `pending` \| `in_progress` \| `completed` \| `cancelled` |
| start_date     | date        | yes      | null | |
| completed_date | date        | yes      | null | |
| notes          | text        | yes      | null | |
| created_at     | timestamptz | no       | now() | |
| updated_at     | timestamptz | no       | now() | trigger |

RLS: `jobs_*_own`. Indexes: `idx_jobs_user_id_created_at`, `idx_jobs_user_id_status`, `idx_jobs_customer_id`.

### `job_materials`

| Column     | Type           | Nullable | Default | Notes |
| ---------- | -------------- | -------- | ------- | ----- |
| id         | uuid           | no       | gen_random_uuid() | PK |
| user_id    | uuid           | no       | none | FK → auth.users |
| job_id     | uuid           | no       | none | FK → jobs (cascade) |
| name       | text           | no       | none | |
| quantity   | numeric(14,4)  | no       | 1 | |
| unit_cost  | numeric(12,2)  | no       | 0 | |
| unit_price | numeric(12,2)  | no       | 0 | Line totals computed in UI |

RLS: `job_materials_*_own`. Indexes: `idx_job_materials_job_id`, `idx_job_materials_user_id`.

### `job_labor`

| Column          | Type           | Nullable | Default | Notes |
| --------------- | -------------- | -------- | ------- | ----- |
| id              | uuid           | no       | gen_random_uuid() | PK |
| user_id         | uuid           | no       | none | FK → auth.users |
| job_id          | uuid           | no       | none | FK → jobs (cascade) |
| team_member_id  | uuid           | no       | none | FK → team_members (restrict) |
| description     | text           | yes      | null | |
| hours           | numeric(14,4)  | no       | 0 | |
| hourly_rate     | numeric(12,2)  | no       | 0 | |

RLS: `job_labor_*_own`. Indexes: `idx_job_labor_job_id`, `idx_job_labor_user_id`, `idx_job_labor_team_member_id`.

### `invoices`

| Column          | Type           | Nullable | Default | Notes |
| --------------- | -------------- | -------- | ------- | ----- |
| id              | uuid           | no       | gen_random_uuid() | PK |
| user_id         | uuid           | no       | none | FK → auth.users |
| invoice_number  | text           | no       | none | **Unique per user**: `(user_id, invoice_number)` |
| customer_id     | uuid           | no       | none | FK → customers (restrict) |
| job_id          | uuid           | no       | none | FK → jobs (restrict) |
| status          | text           | no       | draft | `draft` \| `sent` \| `paid` \| `overdue` \| `cancelled` |
| issue_date      | date           | no       | utc today | |
| due_date        | date           | yes      | null | |
| subtotal        | numeric(12,2)  | no       | 0 | |
| tax_rate        | numeric(7,4)   | no       | 0 | e.g. 0.0825 = 8.25% |
| tax_total       | numeric(12,2)  | no       | 0 | |
| discount_total  | numeric(12,2)  | no       | 0 | |
| total           | numeric(12,2)  | no       | 0 | |
| notes           | text           | yes      | null | |
| created_at      | timestamptz    | no       | now() | |
| updated_at      | timestamptz    | no       | now() | trigger |

RLS: `invoices_*_own`. Indexes: `idx_invoices_user_id_created_at`, `idx_invoices_user_id_status`, `idx_invoices_job_id`, `idx_invoices_customer_id`.

### `invoice_material_lines`

Snapshot rows copied from job materials when an invoice is created (stable print/detail even if the job changes).

| Column     | Type           | Notes |
| ---------- | -------------- | ----- |
| invoice_id | uuid           | FK → invoices (cascade) |
| sort_order | integer        | default 0 |
| name, quantity, unit_cost, unit_price | | same meaning as job_materials |

RLS: `invoice_material_lines_*_own`. Index: `idx_invoice_material_lines_invoice_id`.

### `invoice_labor_lines`

Snapshot labor lines; `team_member_name` is denormalized text.

RLS: `invoice_labor_lines_*_own`. Index: `idx_invoice_labor_lines_invoice_id`.

### `payments`

| Column          | Type           | Notes |
| --------------- | -------------- | ----- |
| invoice_id      | uuid           | FK → invoices (cascade) |
| amount          | numeric(12,2)  | |
| payment_date    | date           | |
| payment_method  | text           | |
| notes           | text           | |

RLS: `payments_*_own`. Indexes: `idx_payments_invoice_id`, `idx_payments_user_id_payment_date`.

### `expense_categories`

Purpose: user-defined labels for organizing expenses (CSV exports and summaries — not tax filing).

| Column       | Type        | Nullable | Notes |
| ------------ | ----------- | -------- | ----- |
| id           | uuid        | no       | PK |
| user_id      | uuid        | no       | FK → auth.users |
| name         | text        | no       | Unique per user: `(user_id, name)` |
| description  | text        | yes      | |
| is_default   | boolean     | no       | default false; informational flag for seeded/template categories |
| created_at   | timestamptz | no       | now() |
| updated_at   | timestamptz | no       | trigger |

RLS: `expense_categories_*_own`. Unique index via constraint `uq_expense_categories_user_name` on `(user_id, name)`.

Referenced by `expenses.expense_category_id` (**set null** on delete).

### `expenses`

| Column               | Type           | Notes |
| -------------------- | -------------- | ----- |
| expense_category_id  | uuid           | FK → expense_categories (nullable after category delete) |
| expense_date         | date           | required |
| vendor               | text           | |
| description          | text           | required |
| amount               | numeric(12,2)  | |
| payment_method       | text           | |
| receipt_url          | text           | optional link to receipt |
| notes                | text           | |

RLS: `expenses_*_own`. Indexes: `idx_expenses_user_id_expense_date`, `idx_expenses_user_id_category`, `idx_expenses_user_id_vendor`.

**Labor reporting index** (on existing `job_labor`): `idx_job_labor_user_id_created_at` — supports filtering labor lines by `created_at` for organizational labor-cost CSV (UTC timestamps).

## Change Log

- 2026-04-29 (later): Added `expense_categories`, `expenses`, and `idx_job_labor_user_id_created_at`. DDL: `supabase/service-business-tax-reports.sql`.
- 2026-04-29: Added Service Business domain tables (`customers`, `team_members`, `jobs`, `job_materials`, `job_labor`, `invoices`, `invoice_material_lines`, `invoice_labor_lines`, `payments`), RLS, indexes, and `set_updated_at` triggers. DDL: `supabase/service-business-schema.sql`.
- 2026-04-26: Extended `items` with `status`, `category`, `priority`, `due_date` (all nullable) so the built-in list manager covers tasks, bills, inventory, client records, and assets without schema renames. Added `idx_items_user_id_due_date`. RLS policies and the `set_updated_at` trigger unchanged.
- 2026-04-21: Initial application schema and policy reference.

