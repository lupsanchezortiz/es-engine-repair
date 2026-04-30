# Service Business Invoice & Job Tracker

This document describes the service-business domain in this application: **customers**, **jobs / work orders**, **team members**, **materials** on jobs, **labor** on jobs, **invoices** (with **line snapshots**), and **payments**. It is not tied to a single trade (mechanic, handyman, etc.) — customize labels and copy in the app when you target a vertical.

## What this app does

- Track **customers** and **jobs** with statuses (`pending`, `in_progress`, `completed`, `cancelled`).
- Record **materials** and **labor** per job for quoting and billing inputs.
- Create **invoices** from a job; invoice **material** and **labor lines** are stored as snapshots so printed totals stay stable if the job changes later.
- Record **payments** against invoices and reconcile balance due in the UI.
- Optionally record **expenses** with **categories**, then use **Tax-friendly reports** (CSV exports and summaries only — not tax preparation).

## Tables overview

| Table | Role |
| ----- | ---- |
| `customers` | Contact and billing identity for clients |
| `team_members` | People who perform work (`hourly_rate`, `is_active`) |
| `jobs` | Work orders linked to a customer |
| `job_materials` | Materials/parts lines on a job |
| `job_labor` | Labor lines on a job (links to `team_members`) |
| `invoices` | Header: numbering, customer, job, status, dates, subtotal, tax, discount, total |
| `invoice_material_lines` | Snapshot of materials on the invoice |
| `invoice_labor_lines` | Snapshot of labor (includes `team_member_name` text) |
| `payments` | Payments applied to an invoice |
| `expense_categories` | Labels for expense organization |
| `expenses` | Dated expenses with optional category, vendor, receipt link |

All of these tables include **`user_id`** → `auth.users` and **Row Level Security** so each signed-in user only sees their own rows. See the full contract in [SCHEMA_REFERENCE.md](./SCHEMA_REFERENCE.md).

## Tax-friendly reports (organization only)

The **Reports** screen aggregates **payments received**, **expenses**, **invoice tax lines**, and **job labor** (by team member) over a date range and exports **CSV** files. This helps owners bundle numbers for an accountant; it does **not** calculate payroll taxes, sales tax liability, or file forms.

1. Run [`supabase/service-business-tax-reports.sql`](../supabase/service-business-tax-reports.sql) after the main service-business schema.
2. Optionally seed default expense category names via [`examples/service-business-seed.sql`](../examples/service-business-seed.sql) or create categories in **Expense categories**.

The optional **`items`** table remains documented for generic list scenarios; the service-business UI is built on the tables above.

## How to run the SQL in Supabase

1. In the [Supabase Dashboard](https://supabase.com/dashboard), open your project → **SQL** → **New query**.
2. If you use the kit’s sample list table, run `examples/sample-schema.sql` first (or ensure `set_updated_at` exists).
3. Run `supabase/service-business-schema.sql` in full.
4. Run `supabase/service-business-tax-reports.sql` if you use expenses and reports.
4. Confirm **Table Editor** shows the new tables and **Authentication** → **Policies** lists the `*_own` policies.
5. Optional: after you have a real user, run `examples/service-business-seed.sql` (edit the `user_id` in the script to match your `auth.users` id — copy it from the app **Profile** page or **Authentication** → **Users**).

## How to customize it for a mechanic shop (example)

- **Copy / nav**: Rename “Jobs” to “Work Orders” or “ROs” in the UI only; routes can stay `/jobs` for stability.
- **Team**: Label “Technicians” in the sidebar; `team_members.role` can store `Master Tech`, `Apprentice`, etc.
- **Materials**: Use “Parts & supplies” in headings; `job_materials.name` can hold part numbers in the string (e.g. `WIX 51348 — oil filter`).
- **Invoices**: Add your shop’s legal name and address in a **print** template or a future **business settings** table (not in the base schema).

## How to customize labels for other service businesses

| Generic | Example labels |
| ------- | ---------------- |
| Service business | Your company name in copy and print header |
| Jobs / work orders | Visits, tickets, projects |
| Team members | Crew, staff, field workers |
| Materials | Parts, supplies, plants, chemicals (keep DB table name `job_materials` unless you fork SQL) |
| Customer | Client, property owner, account |

Keep database identifiers (`jobs`, `job_materials`) stable and change **display strings** in React so you avoid migrations for wording-only changes.

## Suggested next features

- **PDF export for reports** — optional print stylesheet or server-side PDF for report tables (CSV covers MVP).
- **PDF download** — export invoice HTML/CSS to PDF (browser print-to-PDF or a serverless PDF service).
- **Email invoice** — send a link or attachment via Supabase Edge Function + provider (Resend, SendGrid).
- **Business settings page** — company name, address, tax id, default tax rate, invoice numbering prefix.
- **Logo upload** — Supabase Storage + public URL on print layout.
- **Inventory tracking** — stock quantities tied to `job_materials` or a dedicated `inventory_items` table.
- **Payroll reports** — aggregate `job_labor` by `team_member_id` and date range.
- **Expense tracking** — non-job costs with categories for P&L-style views.

---

For implementation details and file layout after the SQL phase, follow the project’s [CUSTOMIZATION_GUIDE.md](./CUSTOMIZATION_GUIDE.md) and keep [SCHEMA_REFERENCE.md](./SCHEMA_REFERENCE.md) updated whenever the database changes.
