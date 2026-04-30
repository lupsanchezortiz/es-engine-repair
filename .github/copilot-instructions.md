# Copilot Instructions

This is a sellable web application. Keep suggestions generic, reusable, and beginner-friendly.

## Priority rules

1. Use `docs/SCHEMA_REFERENCE.md` as the database source of truth.
2. Do not invent tables or columns that are not documented.
3. Keep TypeScript types and Supabase queries aligned with documented schema.
4. Prefer straightforward patterns over unnecessary abstractions.
5. Preserve setup clarity in docs and examples.

## When adding a new resource

- Follow the workflow in `docs/CUSTOMIZATION_GUIDE.md`.
- Update `docs/SCHEMA_REFERENCE.md` and matching SQL examples in `examples/`.
