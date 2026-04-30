# AGENTS.md

## Repo intent

This repository is a sellable web application. Keep all code generic, reusable, and beginner-friendly.

## Source of truth policy

For database-related work, `docs/SCHEMA_REFERENCE.md` is authoritative.

Before changing queries, types, migrations, or policies:

1. Read `docs/SCHEMA_REFERENCE.md`.
2. Ensure changes match documented tables/columns/policies.
3. Do not invent undocumented schema.

After database changes:

1. Update `docs/SCHEMA_REFERENCE.md` in the same change set.
2. Update related SQL examples in `examples/`.

## Customization references

- How to add resources/tables: `docs/CUSTOMIZATION_GUIDE.md`
- SQL examples and policy snippets: `examples/`

## Quality standards

- Prefer simple, maintainable patterns over clever abstractions.
- Avoid personal branding or project-specific hardcoding.
- Keep setup and docs clear for beginner buyers.