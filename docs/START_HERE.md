# START HERE

Welcome to Service Business Invoice Tracker. This application is designed for service businesses that need clear workflows for jobs, invoicing, expense tracking, and reporting.

## What this product includes

- React + Vite + TypeScript setup
- Tailwind CSS styling system
- Supabase authentication and session handling
- Protected routing with dashboard app shell
- Flexible list manager UI (table + card views) backed by the `items` table — works for tasks, bills, inventory, clients, assets, or any list-shaped data
- Product-focused docs and examples

## Quick install

1. Install dependencies:
  - `npm install`
2. Create your local environment file:
  - Copy `.env.example` to `.env`
3. Add Supabase values:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
4. Start local dev server:
  - `npm run dev`

## Connect Supabase

1. Create a Supabase project.
2. In Supabase SQL Editor, run `examples/sample-schema.sql`.
3. In Supabase Auth settings, enable Email provider.
4. In Project Settings > API, copy URL and anon key into `.env`.

## Source of truth for database changes

When you add or modify tables, always update:

- `docs/SCHEMA_REFERENCE.md` (human-readable contract)
- SQL in `examples/` that matches those changes

This keeps your project and AI tooling aligned.

## License note

This application is sold under a commercial license. Buyers can use and
modify it for end products, but cannot resell or redistribute the source
as a competing product. See the root `LICENSE` file for full terms.