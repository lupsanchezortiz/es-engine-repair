import { supabase } from "../../lib/supabaseClient";
import { num } from "./numbers";

export interface IncomeReportRow {
  payment_id: string;
  invoice_number: string;
  customer_name: string;
  payment_date: string;
  payment_method: string | null;
  amount: number;
  notes: string | null;
}

export interface ExpenseReportRow {
  id: string;
  expense_date: string;
  category_name: string;
  vendor: string | null;
  description: string;
  payment_method: string | null;
  amount: number;
  notes: string | null;
}

export interface ProfitSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
}

export interface SalesTaxReportRow {
  invoice_number: string;
  issue_date: string;
  customer_name: string;
  subtotal: number;
  tax_rate: number;
  tax_total: number;
  total: number;
}

export interface LaborCostReportRow {
  team_member_name: string;
  total_hours: number;
  total_labor_cost: number;
  avg_hourly_rate: number;
}

function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** PostgREST sometimes returns a single embedded row or a one-element array — normalize. */
function relOne<T>(value: T | T[] | null | undefined): T | null {
  if (value == null) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

export async function getIncomeReport(startDate: string, endDate: string): Promise<IncomeReportRow[]> {
  const { data, error } = await supabase
    .from("payments")
    .select(
      `
      id,
      amount,
      payment_date,
      payment_method,
      notes,
      invoices (
        invoice_number,
        customers ( full_name )
      )
    `,
    )
    .gte("payment_date", startDate)
    .lte("payment_date", endDate)
    .order("payment_date", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((raw) => {
    const row = raw as Record<string, unknown>;
    const inv = relOne(row.invoices as { invoice_number?: string; customers?: unknown } | null | undefined);
    const cust = relOne(inv?.customers as { full_name?: string } | null | undefined);
    const custName = cust?.full_name ?? "";
    return {
      payment_id: String(row.id ?? ""),
      invoice_number: inv?.invoice_number ?? "",
      customer_name: custName,
      payment_date: String(row.payment_date ?? ""),
      payment_method: (row.payment_method ?? null) as string | null,
      amount: num(row.amount),
      notes: (row.notes ?? null) as string | null,
    };
  });
}

export async function getExpenseReport(startDate: string, endDate: string): Promise<ExpenseReportRow[]> {
  const { data, error } = await supabase
    .from("expenses")
    .select("id, expense_date, vendor, description, amount, payment_method, notes, expense_categories ( name )")
    .gte("expense_date", startDate)
    .lte("expense_date", endDate)
    .order("expense_date", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((raw) => {
    const row = raw as Record<string, unknown>;
    const cat = relOne(row.expense_categories as { name?: string } | null | undefined);
    return {
      id: String(row.id ?? ""),
      expense_date: String(row.expense_date ?? ""),
      category_name: cat?.name ?? "Uncategorized",
      vendor: (row.vendor ?? null) as string | null,
      description: String(row.description ?? ""),
      payment_method: (row.payment_method ?? null) as string | null,
      amount: num(row.amount),
      notes: (row.notes ?? null) as string | null,
    };
  });
}

/** Sum of expense amounts per category name for the date range (includes Uncategorized). */
export async function getExpenseCategoryTotals(startDate: string, endDate: string): Promise<{ category_name: string; total: number }[]> {
  const rows = await getExpenseReport(startDate, endDate);
  const map = new Map<string, number>();
  for (const r of rows) {
    map.set(r.category_name, (map.get(r.category_name) ?? 0) + r.amount);
  }
  return [...map.entries()]
    .map(([category_name, total]) => ({ category_name, total: roundMoney(total) }))
    .sort((a, b) => a.category_name.localeCompare(b.category_name));
}

export async function getProfitSummary(startDate: string, endDate: string): Promise<ProfitSummary> {
  const [incomeRows, expenseRows] = await Promise.all([
    supabase.from("payments").select("amount").gte("payment_date", startDate).lte("payment_date", endDate),
    supabase.from("expenses").select("amount").gte("expense_date", startDate).lte("expense_date", endDate),
  ]);

  if (incomeRows.error) throw new Error(incomeRows.error.message);
  if (expenseRows.error) throw new Error(expenseRows.error.message);

  const totalIncome = (incomeRows.data ?? []).reduce((a, row) => a + num((row as { amount: unknown }).amount), 0);
  const totalExpenses = (expenseRows.data ?? []).reduce((a, row) => a + num((row as { amount: unknown }).amount), 0);

  return {
    totalIncome: roundMoney(totalIncome),
    totalExpenses: roundMoney(totalExpenses),
    netProfit: roundMoney(totalIncome - totalExpenses),
  };
}

export async function getSalesTaxCollectedReport(startDate: string, endDate: string): Promise<SalesTaxReportRow[]> {
  const { data, error } = await supabase
    .from("invoices")
    .select("invoice_number, issue_date, subtotal, tax_rate, tax_total, total, customers ( full_name )")
    .gte("issue_date", startDate)
    .lte("issue_date", endDate)
    .order("issue_date", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((raw) => {
    const row = raw as Record<string, unknown>;
    const cust = relOne(row.customers as { full_name?: string } | null | undefined);
    return {
      invoice_number: String(row.invoice_number ?? ""),
      issue_date: String(row.issue_date ?? ""),
      customer_name: cust?.full_name ?? "",
      subtotal: num(row.subtotal),
      tax_rate: num(row.tax_rate),
      tax_total: num(row.tax_total),
      total: num(row.total),
    };
  });
}

export async function getLaborCostReport(startDate: string, endDate: string): Promise<LaborCostReportRow[]> {
  const startIso = `${startDate}T00:00:00.000Z`;
  const endIso = `${endDate}T23:59:59.999Z`;

  const { data, error } = await supabase
    .from("job_labor")
    .select("hours, hourly_rate, team_member_id, team_members ( full_name )")
    .gte("created_at", startIso)
    .lte("created_at", endIso);

  if (error) throw new Error(error.message);

  type Agg = { name: string; hours: number; cost: number };
  const byMember = new Map<string, Agg>();

  for (const raw of data ?? []) {
    const row = raw as Record<string, unknown>;
    const tm = relOne(row.team_members as { full_name?: string } | null | undefined);
    const h = num(row.hours);
    const rate = num(row.hourly_rate);
    const cost = h * rate;
    const name = tm?.full_name ?? "Unknown";
    const key = String(row.team_member_id ?? "");
    const prev = byMember.get(key) ?? { name, hours: 0, cost: 0 };
    prev.hours += h;
    prev.cost += cost;
    prev.name = name;
    byMember.set(key, prev);
  }

  return [...byMember.values()]
    .map((a) => ({
      team_member_name: a.name,
      total_hours: roundMoney(a.hours),
      total_labor_cost: roundMoney(a.cost),
      avg_hourly_rate: a.hours > 0 ? roundMoney(a.cost / a.hours) : 0,
    }))
    .sort((x, y) => x.team_member_name.localeCompare(y.team_member_name));
}

export async function sumSalesTaxCollected(startDate: string, endDate: string): Promise<number> {
  const { data, error } = await supabase.from("invoices").select("tax_total").gte("issue_date", startDate).lte("issue_date", endDate);
  if (error) throw new Error(error.message);
  return roundMoney((data ?? []).reduce((a, row) => a + num((row as { tax_total: unknown }).tax_total), 0));
}
