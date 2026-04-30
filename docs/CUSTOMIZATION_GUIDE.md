# CUSTOMIZATION GUIDE

Use this guide to adapt the application quickly without breaking core patterns.

## 1) Rename branding

Checklist:

1. Update `src/config/app.ts` (`name`, `description`).
2. Update page title in `index.html`.
3. Update `README.md` product copy if needed.
4. Verify dashboard and auth screens reflect your new brand.

## 2) Add a new page

Checklist:

1. Create page component in `src/pages/`.
2. Add route in `src/routes/AppRouter.tsx`.
3. Add nav link in `src/layouts/AppShell.tsx` if needed.
4. Verify page access behavior for authenticated users.

## 3) Add a new resource/table (recommended workflow)

1. Create or migrate the table in Supabase SQL Editor.
2. Enable RLS and create policies.
3. Update `docs/SCHEMA_REFERENCE.md` first (or alongside SQL).
4. Add SQL examples in `examples/` if reusable.
5. Add TS type in `src/types/`.
6. Copy `src/features/items/` as a starting point and rename it.
7. Update `supabase.from("table_name")` calls.
8. Add list/create/edit pages and route entries.
9. Add nav item in `AppShell`.
10. Test create/update/delete under an authenticated user.

## 4) Extend or trim the built-in list manager

The `items` table ships with optional `status`, `category`, `priority`, and `due_date` columns so it works as a generic list manager (tasks, bills, inventory, clients, assets, etc.). You can keep all four, drop the ones you don't need, or add more.

### Add a new column

1. Add the column in Supabase (or update `examples/sample-schema.sql`).
2. Update `docs/SCHEMA_REFERENCE.md`.
3. Add the field to `Item` and `ItemFormValues` in `src/types/item.ts`.
4. Add validation in `src/features/items/itemSchema.ts`.
5. Add an input to `src/features/items/components/ItemForm.tsx`.
6. Render the field in `src/pages/ItemsListPage.tsx` (add a `<th>`/`<td>` to `TableView` and a row to the card layout).
7. Map empty string to `null` in `toPayload` inside `src/features/items/itemService.ts`.

### Remove a column you don't need

1. Drop the column in Supabase (or skip it in your migration).
2. Update `docs/SCHEMA_REFERENCE.md`.
3. Remove the field from `src/types/item.ts`, `itemSchema.ts`, the form, and the list page table/card render.
4. Remove the corresponding entry from `toPayload` in `itemService.ts`.

### Rename "Lists" to your own term

Search the codebase for the strings "Lists" and "list item" in `src/`. The URL path stays `/items` for stability — only UI copy and the nav label in `src/layouts/AppShell.tsx` need to change.

## 5) Theming (light / dark / system)

The application ships with a class-based dark mode driven by `src/features/theme/ThemeProvider.tsx`. The user's choice is persisted in `localStorage` under the key `starter-kit:theme`. A small inline script in `index.html` applies the class before React mounts to avoid a flash of the wrong theme.

### Change the default theme

- Edit the fallback in `src/features/theme/ThemeProvider.tsx` (`readStoredTheme`) and the matching fallback in the inline script in `index.html`. Both must agree.

### Adjust dark colors

- Background and foreground for the body live as CSS variables in `src/index.css` (`:root` and `:root.dark`).
- Per-component dark colors use Tailwind `dark:` utilities (for example `dark:bg-slate-900`, `dark:text-slate-100`). Search for `dark:` in `src/` to tune them.

### Remove dark mode entirely

1. Delete `src/features/theme/` and the `<ThemeProvider>` wrapper in `src/main.tsx`.
2. Delete the inline `<script>` block in `index.html`.
3. Optionally strip the `dark:` utilities from the codebase (they'll just be inert without the provider).

## 6) Rename `items` to your domain

Recommended order:

1. Duplicate and adjust SQL table + policies.
2. Update `SCHEMA_REFERENCE.md`.
3. Rename `src/features/items/` and related pages/types/routes.
4. Replace references to `items` in UI copy and links.
5. Delete old resource only after new one is verified.

## 7) Keep docs reliable

- Treat `docs/SCHEMA_REFERENCE.md` as your contract.
- Keep `examples/*.sql` synchronized with actual schema.
- Update this guide if your structure changes.