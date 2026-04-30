-- Demo seed for Service Business Invoice & Job Tracker
--
-- Prerequisites:
--   1. Run supabase/service-business-schema.sql.
--   2. Run supabase/service-business-tax-reports.sql (expense categories & expenses).
--   2. Replace the uuid assigned to `uid` below with your Supabase Auth user id
--      (Profile page in the app, or Dashboard → Authentication → Users).
--
-- Then run this entire script in the SQL Editor.

do $$
declare
  uid uuid := '00000000-0000-0000-0000-000000000000'::uuid; -- <<< REPLACE with your auth.users id
  c_a uuid := 'a1000000-0000-4000-8000-000000000001'::uuid;
  c_b uuid := 'a1000000-0000-4000-8000-000000000002'::uuid;
  tm_lead uuid := 'b2000000-0000-4000-8000-000000000001'::uuid;
  tm_field uuid := 'b2000000-0000-4000-8000-000000000002'::uuid;
  j_site uuid := 'c3000000-0000-4000-8000-000000000001'::uuid;
  j_repair uuid := 'c3000000-0000-4000-8000-000000000002'::uuid;
  inv uuid := 'd4000000-0000-4000-8000-000000000001'::uuid;
  subtotal numeric(12, 2);
  tax_rate numeric(7, 4) := 0.0825;
  tax_total numeric(12, 2);
  disc numeric(12, 2) := 25.00;
  grand numeric(12, 2);
begin
  if uid = '00000000-0000-0000-0000-000000000000'::uuid then
    raise exception 'Replace the uid placeholder with your auth.users id before running this seed.';
  end if;

  insert into public.customers (id, user_id, full_name, phone, email, address, notes)
  values
    (c_a, uid, 'Riverbend Property Group', '555-0100', 'ops@riverbend.example', '1200 Oak Ave, Springfield', 'Prefers morning appointments.'),
    (c_b, uid, 'Harbor View Cafe', '555-0199', 'owner@harborview.example', '88 Pier Rd, Springfield', 'Kitchen exhaust annual service.');

  insert into public.team_members (id, user_id, full_name, role, hourly_rate, is_active)
  values
    (tm_lead, uid, 'Alex Morgan', 'Lead Technician', 68.00, true),
    (tm_field, uid, 'Jordan Lee', 'Field Specialist', 52.00, true);

  insert into public.jobs (id, user_id, customer_id, title, description, status, start_date, notes)
  values
    (j_site, uid, c_a, 'Quarterly maintenance — Building A', 'HVAC filter swap, belt inspection, drain lines.', 'in_progress', current_date - 3, 'Gate code: 4521'),
    (j_repair, uid, c_b, 'Commercial mixer diagnosis', 'Intermittent overload; inspect motor leads.', 'completed', current_date - 10, 'Completed same day.');

  insert into public.job_materials (user_id, job_id, name, quantity, unit_cost, unit_price)
  values
    (uid, j_site, 'Pleated air filter 20x25x1', 6, 8.50, 19.99),
    (uid, j_site, 'Condensate pan treatment tablets', 1, 12.00, 24.00),
    (uid, j_repair, 'Replacement capacitor 45/5 MFD', 1, 22.00, 55.00);

  insert into public.job_labor (user_id, job_id, team_member_id, description, hours, hourly_rate)
  values
    (uid, j_site, tm_lead, 'Inspect rooftop units, replace filters, record pressures.', 3.5, 68.00),
    (uid, j_site, tm_field, 'Drain line flush and safety checks.', 2.0, 52.00),
    (uid, j_repair, tm_lead, 'Diagnose electrical fault and verify amp draw.', 2.25, 68.00);

  -- Invoice for j_repair only (material + labor on that job)
  subtotal := 55.00 + (2.25 * 68.00);
  tax_total := round(subtotal * tax_rate, 2);
  grand := round(subtotal + tax_total - disc, 2);

  insert into public.invoices (
    id, user_id, invoice_number, customer_id, job_id, status, issue_date, due_date,
    subtotal, tax_rate, tax_total, discount_total, total, notes
  )
  values (
    inv, uid, 'INV-2026-0001', c_b, j_repair, 'sent', current_date - 8, current_date + 22,
    subtotal, tax_rate, tax_total, disc, grand, 'Thank you for your business.'
  );

  insert into public.invoice_material_lines (user_id, invoice_id, sort_order, name, quantity, unit_cost, unit_price)
  values (uid, inv, 0, 'Replacement capacitor 45/5 MFD', 1, 22.00, 55.00);

  insert into public.invoice_labor_lines (user_id, invoice_id, sort_order, team_member_name, description, hours, hourly_rate)
  values (uid, inv, 0, 'Alex Morgan', 'Diagnose electrical fault and verify amp draw.', 2.25, 68.00);

  insert into public.payments (user_id, invoice_id, amount, payment_date, payment_method, notes)
  values (uid, inv, round(grand * 0.5, 2), current_date - 5, 'Card', 'Deposit — remainder due on receipt.');

  insert into public.expense_categories (user_id, name, description, is_default)
  select uid, v.name, null::text, true
  from (
    values
      ('Parts & Materials'),
      ('Tools & Equipment'),
      ('Fuel'),
      ('Vehicle Maintenance'),
      ('Rent'),
      ('Utilities'),
      ('Office Supplies'),
      ('Insurance'),
      ('Advertising'),
      ('Payroll / Contractor Labor'),
      ('Other')
  ) as v(name);

  insert into public.expenses (user_id, expense_category_id, expense_date, vendor, description, amount, payment_method, notes)
  select
    uid,
    (select id from public.expense_categories ec where ec.user_id = uid and ec.name = 'Fuel' limit 1),
    current_date - 2,
    'Town Gas & Go',
    'Fuel for service van',
    62.40,
    'Card',
    'Receipt on file'
  ;
end $$;
