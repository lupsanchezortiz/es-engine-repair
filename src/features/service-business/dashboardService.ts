import { supabase } from "../../lib/supabaseClient";
import { countActiveJobs } from "./jobService";
import { countUnpaidInvoices, getRecentInvoices } from "./invoiceService";
import { getRecentJobs } from "./jobService";
import { sumExpensesInRange } from "./expenseService";
import { sumSalesTaxCollected } from "./reportService";
import { num } from "./numbers";

/** First and last calendar day (YYYY-MM-DD) for the current month in local time. */
function monthBounds(): { start: string; end: string } {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const mm = String(m + 1).padStart(2, "0");
  const start = `${y}-${mm}-01`;
  const lastDay = new Date(y, m + 1, 0).getDate();
  const end = `${y}-${mm}-${String(lastDay).padStart(2, "0")}`;
  return { start, end };
}

function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export interface DashboardData {
  activeJobsCount: number;
  unpaidInvoicesCount: number;
  revenueThisMonth: number;
  expensesThisMonth: number;
  netProfitThisMonth: number;
  salesTaxCollectedThisMonth: number;
  recentJobs: Awaited<ReturnType<typeof getRecentJobs>>;
  recentInvoices: Awaited<ReturnType<typeof getRecentInvoices>>;
}

export async function getDashboardData(): Promise<DashboardData> {
  const { start, end } = monthBounds();

  const [
    activeJobsCount,
    unpaidInvoicesCount,
    recentJobs,
    recentInvoices,
    paymentsRes,
    expensesThisMonth,
    salesTaxCollectedThisMonth,
  ] = await Promise.all([
    countActiveJobs(),
    countUnpaidInvoices(),
    getRecentJobs(5),
    getRecentInvoices(5),
    supabase.from("payments").select("amount").gte("payment_date", start).lte("payment_date", end),
    sumExpensesInRange(start, end),
    sumSalesTaxCollected(start, end),
  ]);

  if (paymentsRes.error) {
    throw new Error(paymentsRes.error.message);
  }

  const revenueThisMonth = (paymentsRes.data ?? []).reduce((acc, row) => acc + num((row as { amount: unknown }).amount), 0);
  const rev = roundMoney(revenueThisMonth);
  const netProfitThisMonth = roundMoney(rev - expensesThisMonth);

  return {
    activeJobsCount,
    unpaidInvoicesCount,
    revenueThisMonth: rev,
    expensesThisMonth: roundMoney(expensesThisMonth),
    netProfitThisMonth,
    salesTaxCollectedThisMonth: roundMoney(salesTaxCollectedThisMonth),
    recentJobs,
    recentInvoices,
  };
}
