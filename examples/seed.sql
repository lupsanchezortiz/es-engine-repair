-- Optional seed script for local testing.
-- Run this after creating a test user and signing in.
-- Replace USER_UUID with an auth.users.id value from your project.
--
-- These rows demonstrate that the same `items` table can hold tasks, bills,
-- inventory, client records, and assets without schema changes. Buyers can
-- delete the categories they don't need or keep all of them while customizing.

insert into public.items (user_id, title, description, status, category, priority, due_date)
values
  ('USER_UUID', 'Launch checklist',  'Update README and customize brand text',     'todo',        'Tasks',     'high',   '2026-05-10'),
  ('USER_UUID', 'Refactor auth flow','Migrate to magic-link sign-in',              'in progress', 'Tasks',     'medium', '2026-05-20'),
  ('USER_UUID', 'Electric bill',     'Pay before late fee applies',                'unpaid',      'Bills',     'medium', '2026-05-01'),
  ('USER_UUID', 'Domain renewal',    'Annual auto-renew scheduled',                'scheduled',   'Bills',     'low',    '2026-06-01'),
  ('USER_UUID', 'Coffee beans 2kg',  'Restock for office kitchen',                 'in stock',    'Inventory', 'low',    null),
  ('USER_UUID', 'Acme Corp',         'Quarterly check-in scheduled with team',     'active',      'Clients',   'high',   '2026-05-15'),
  ('USER_UUID', 'Beta tester #12',   'Onboard and collect first-week feedback',    'pending',     'Clients',   'medium', null),
  ('USER_UUID', 'MacBook Pro M3',    'Assigned to: Marketing lead',                'assigned',    'Assets',    null,     null);
