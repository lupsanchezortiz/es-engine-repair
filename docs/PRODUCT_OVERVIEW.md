# PRODUCT OVERVIEW

Service Business Invoice Tracker provides a clean baseline for managing customers, jobs, invoices, expenses, and accounting-friendly reports.

## Project structure

```text
src/
  components/   reusable UI primitives
  config/       app-level constants
  features/     domain features (auth, items)
  layouts/      page shells and layout wrappers
  lib/          external clients (Supabase)
  pages/        route-level pages
  routes/       router and route guards
  types/        shared TypeScript types
  utils/        helper utilities
docs/           buyer documentation
examples/       SQL/env examples for setup and customization
```

## Major features

- Auth: sign up, sign in, sign out, session persistence
- Protected routes: unauthenticated users are redirected to `/login`
- Dashboard shell: responsive sidebar + content area
- Flexible list manager: `items` list/create/edit/delete backed by table + card views, with optional `status`, `category`, `priority`, and `due_date` fields. Loading, empty, and error states are wired in.
- Theming: light / dark / system theme with a toggle on the Profile page. The choice is persisted in `localStorage` and applied before paint via a small inline script in `index.html` (no flash of wrong theme).

## How auth works

- `src/lib/supabaseClient.ts` creates one Supabase client from env vars.
- `src/features/auth/AuthProvider.tsx` keeps session state synced.
- `src/routes/ProtectedRoute.tsx` blocks private pages when not signed in.

## How routing works

- Public routes: `/login`, `/register`
- Protected layout routes: `/`, `/items`, `/items/new`, `/items/:itemId/edit`, `/settings/profile`
- Fallback route: `/404`

## How the list manager works

- Data access lives in `src/features/items/itemService.ts` (CRUD against `public.items`).
- Validation uses `zod` in `src/features/items/itemSchema.ts`.
- Shared form UI lives in `src/features/items/components/ItemForm.tsx`.
- The list page in `src/pages/ItemsListPage.tsx` renders a table view by default on desktop (`md+`) and a card view on mobile. Desktop users can toggle between the two; the choice is persisted in `localStorage` under `starter-kit:lists-view`.

## How theming works

- Theme state lives in `src/features/theme/ThemeProvider.tsx` and is consumed via the `useTheme` hook.
- The user choice (`"light" | "dark" | "system"`) is stored in `localStorage` under `starter-kit:theme`.
- When the choice is `"system"`, the provider listens to `prefers-color-scheme: dark` and updates the resolved theme reactively.
- Tailwind v4 is configured with `@custom-variant dark (&:where(.dark, .dark *));` in `src/index.css`, so any `dark:` utility activates when `<html>` has the `.dark` class.
- A tiny inline script in `index.html` reads the stored preference and sets the class before React mounts to prevent a flash of the wrong theme.

## How to customize

1. Update `docs/SCHEMA_REFERENCE.md` for your tables/policies.
2. Replace or extend `items` with your own resource.
3. Follow `docs/CUSTOMIZATION_GUIDE.md` for exact implementation steps.

