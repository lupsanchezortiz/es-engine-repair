# ES Engine Repair Pilot Runbook

This runbook is for launching and testing the `pilot/es-engine-repair` branch with isolated infrastructure.

## 1) Branch and local checks

```bash
git checkout "pilot/es-engine-repair"
npm install
npm run typecheck
npm run lint
```

## 2) Supabase pilot project (manual)

Create a dedicated Supabase project for the pilot (recommended project name: `es-engine-repair-pilot`), then run SQL in this order:

1. `examples/sample-schema.sql`
2. `supabase/service-business-schema.sql`
3. `supabase/service-business-tax-reports.sql` (optional but recommended for reports)

After SQL setup:

- In Supabase Dashboard, copy:
  - Project URL
  - Anon public key
- Create your dad's pilot login in Auth (or let him self-register, if enabled).

## 3) Netlify separate pilot site (manual)

Create a new Netlify site from this repository with:

- Branch: `pilot/es-engine-repair`
- Build command: `npm run build`
- Publish directory: `dist`

Set environment variables on the Netlify pilot site:

- `VITE_SUPABASE_URL` = pilot Supabase project URL
- `VITE_SUPABASE_ANON_KEY` = pilot Supabase anon key

Redeploy after saving env vars.

## 4) Pilot acceptance test checklist

Run these in the deployed pilot URL:

- [ ] Register/sign in works
- [ ] Create customer
- [ ] Create job linked to customer
- [ ] Add materials and labor to job
- [ ] Create invoice from job
- [ ] Record payment
- [ ] Add expense
- [ ] Open reports page and export CSV
- [ ] Verify header/title shows ES Engine Repair pilot branding

## 5) Dad testing protocol

Ask your dad to run these 5 real workflows:

1. New customer + job intake
2. Job completion and invoice creation
3. Payment recording and outstanding balance check
4. Expense entry for real operating cost
5. Report export for accountant review

## 6) Feedback triage template

Use this simple structure while reviewing pilot feedback:

### Must-fix bugs
- Issue:
- Steps to reproduce:
- Expected vs actual:
- Priority:

### Usability friction
- Workflow:
- Friction point:
- Suggested UX change:

### Feature requests
- Requested feature:
- Business value:
- Should it be pilot-only or reusable in main product:

## 7) Post-pilot decision gate

After 1-2 weeks of pilot use:

- If changes are reusable, merge selected commits back to main branch.
- If this becomes long-term custom software for ES Engine Repair, split into a dedicated repository.
