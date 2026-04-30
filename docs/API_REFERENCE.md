# API REFERENCE

This application uses the Supabase JS client directly.

## Auth client flows

Source files:

- `src/features/auth/AuthProvider.tsx`
- `src/lib/supabaseClient.ts`

### Sign in

- Method: `supabase.auth.signInWithPassword({ email, password })`
- Triggered from: `src/pages/LoginPage.tsx`

### Sign up

- Method: `supabase.auth.signUp({ email, password })`
- Triggered from: `src/pages/RegisterPage.tsx`

### Sign out

- Method: `supabase.auth.signOut()`
- Triggered from: `src/layouts/AppShell.tsx`

## Data access pattern (`items`)

Source file: `src/features/items/itemService.ts`

- `getItems()` -> `select("*").order("created_at", { ascending: false })`
- `getItemById(id)` -> `select("*").eq("id", id).single()`
- `createItem(values)` -> reads the current `user_id` from the session and runs `insert({ ...payload, user_id }).select("*").single()`
- `updateItem(id, values)` -> `update(payload).eq("id", id).select("*").single()`
- `deleteItem(id)` -> `delete().eq("id", id)`

### Why `createItem` sets `user_id`

The RLS insert policy on `public.items` is `with check (auth.uid() = user_id)`. The Supabase JS client does not auto-populate `user_id`, so the service reads it from `supabase.auth.getSession()` and passes it explicitly. Update / delete / select work without setting `user_id` because their RLS policies match against the existing row's `user_id`.

If you copy this pattern for a new resource, remember to set `user_id` (or whichever column your RLS policy checks) on insert.

## Expected item shape

See:

- `src/types/item.ts`
- `docs/SCHEMA_REFERENCE.md`

Fields:

- `id`, `user_id`, `title`, `description`, `status`, `category`, `priority`, `due_date`, `created_at`, `updated_at`

The four list-manager fields (`status`, `category`, `priority`, `due_date`) are nullable. The service layer maps empty strings from the form to `null` before insert/update.

## Validation

Source file: `src/features/items/itemSchema.ts`

- `title`: required, min 2, max 120
- `description`: optional, max 1000
- `status`: optional, max 60
- `category`: optional, max 60
- `priority`: optional, max 60
- `due_date`: optional, must match `YYYY-MM-DD` or be empty

Validation runs client-side before Supabase calls.
