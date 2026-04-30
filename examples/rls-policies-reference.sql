-- Reusable RLS patterns for owner-scoped tables.
-- Replace "your_table" and "owner_column" to reuse.

alter table public.your_table enable row level security;

create policy "your_table_select_own"
on public.your_table
for select
using (auth.uid() = owner_column);

create policy "your_table_insert_own"
on public.your_table
for insert
with check (auth.uid() = owner_column);

create policy "your_table_update_own"
on public.your_table
for update
using (auth.uid() = owner_column)
with check (auth.uid() = owner_column);

create policy "your_table_delete_own"
on public.your_table
for delete
using (auth.uid() = owner_column);
