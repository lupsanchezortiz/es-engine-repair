# Service Business Invoice Tracker

A lightweight web app for service businesses to track jobs, invoices, expenses, and generate clean reports for accounting.

## Features

- Track customers, jobs, materials, and labor in one workflow.
- Create invoices from job data with stable line-item snapshots.
- Track operational expenses and categorize costs for cleaner bookkeeping.
- Generate tax-friendly summaries and export CSV reports for accountants.
- Use secure authentication, protected routes, and responsive dashboard screens.

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- React Router
- Supabase (Auth + Postgres + RLS)
- Zod

## Setup Instructions

1. Install dependencies:
   - `npm install`
2. Create your local environment file:
   - copy `.env.example` to `.env`
3. Add required variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Run SQL in Supabase SQL Editor:
   - `examples/sample-schema.sql` (base schema)
   - `supabase/service-business-schema.sql` (service business domain)
   - `supabase/service-business-tax-reports.sql` (expenses/reports, optional)
5. Start development server:
   - `npm run dev`

## Deployment (Netlify)

1. Connect this repository to Netlify.
2. Set build command to `npm run build`.
3. Set publish directory to `dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Netlify environment variables.
5. Deploy and verify authentication + database connectivity.

## Documentation

- Onboarding: `docs/START_HERE.md`
- Product architecture: `docs/PRODUCT_OVERVIEW.md`
- Database contract: `docs/SCHEMA_REFERENCE.md`
- Customization steps: `docs/CUSTOMIZATION_GUIDE.md`
- API and client patterns: `docs/API_REFERENCE.md`
- Service business domain notes: `docs/SERVICE_BUSINESS_TEMPLATE.md`

## Screenshots

Add product screenshots here:

- Login screen
- Dashboard overview
- Jobs and invoice flow
- Reports export screens

## License

This project uses a commercial license. You can use and modify it for personal,
client, and commercial end products, but you cannot resell or redistribute the
source as a competing product. See `LICENSE` for full terms.