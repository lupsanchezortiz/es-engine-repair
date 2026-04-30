# Examples Folder

This folder contains copy-ready assets for customers using this application.

## Files

- `sample-schema.sql`: full `items` table schema, trigger, indexes, and RLS policies.
- `rls-policies-reference.sql`: reusable owner-based policy snippets for new tables.
- `sample-env.txt`: environment variable template that mirrors `.env.example`.
- `seed.sql`: optional sample records for local/manual testing.

## Suggested order

1. Run `sample-schema.sql` in the Supabase SQL editor.
2. Configure your app `.env` with values from `sample-env.txt`.
3. Optionally adapt and run `seed.sql`.
4. If adding a new table, use `rls-policies-reference.sql` and update `docs/SCHEMA_REFERENCE.md`.