import { useCallback, useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import {
  getExpenseCategoryTotals,
  getExpenseReport,
  getIncomeReport,
  getLaborCostReport,
  getProfitSummary,
  getSalesTaxCollectedReport,
  type IncomeReportRow,
  type LaborCostReportRow,
  type ProfitSummary,
  type SalesTaxReportRow,
} from "../features/service-business/reportService";
import { exportToCsv } from "../utils/csv";
import { formatMoney } from "../utils/money";

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function boundsThisMonth(): { start: string; end: string } {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const mm = pad(m + 1);
  const start = `${y}-${mm}-01`;
  const lastDay = new Date(y, m + 1, 0).getDate();
  const end = `${y}-${mm}-${pad(lastDay)}`;
  return { start, end };
}

function boundsThisYear(): { start: string; end: string } {
  const y = new Date().getFullYear();
  return { start: `${y}-01-01`, end: `${y}-12-31` };
}

function boundsLastYear(): { start: string; end: string } {
  const y = new Date().getFullYear() - 1;
  return { start: `${y}-01-01`, end: `${y}-12-31` };
}

export function ReportsPage() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [rangeLabel, setRangeLabel] = useState("This month");

  const [profit, setProfit] = useState<ProfitSummary | null>(null);
  const [incomeRows, setIncomeRows] = useState<IncomeReportRow[]>([]);
  const [expenseDetail, setExpenseDetail] = useState<Awaited<ReturnType<typeof getExpenseReport>>>([]);
  const [categoryTotals, setCategoryTotals] = useState<{ category_name: string; total: number }[]>([]);
  const [salesTaxRows, setSalesTaxRows] = useState<SalesTaxReportRow[]>([]);
  const [laborRows, setLaborRows] = useState<LaborCostReportRow[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const applyRange = useCallback(async (start: string, end: string, label: string) => {
    setStartDate(start);
    setEndDate(end);
    setRangeLabel(label);
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [p, inc, exp, catTot, tax, lab] = await Promise.all([
        getProfitSummary(start, end),
        getIncomeReport(start, end),
        getExpenseReport(start, end),
        getExpenseCategoryTotals(start, end),
        getSalesTaxCollectedReport(start, end),
        getLaborCostReport(start, end),
      ]);
      setProfit(p);
      setIncomeRows(inc);
      setExpenseDetail(exp);
      setCategoryTotals(catTot);
      setSalesTaxRows(tax);
      setLaborRows(lab);
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : "Unable to load reports.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const { start, end } = boundsThisMonth();
    void applyRange(start, end, "This month");
  }, [applyRange]);

  function handlePreset(preset: "month" | "year" | "lastYear") {
    if (preset === "month") {
      const b = boundsThisMonth();
      void applyRange(b.start, b.end, "This month");
    } else if (preset === "year") {
      const b = boundsThisYear();
      void applyRange(b.start, b.end, "This year");
    } else {
      const b = boundsLastYear();
      void applyRange(b.start, b.end, "Last year");
    }
  }

  function handleCustomApply() {
    if (!startDate || !endDate) {
      setErrorMessage("Choose start and end dates.");
      return;
    }
    if (startDate > endDate) {
      setErrorMessage("Start date must be before end date.");
      return;
    }
    void applyRange(startDate, endDate, "Custom range");
  }

  const salesTaxSum = salesTaxRows.reduce((a, r) => a + r.tax_total, 0);
  const laborCostSum = laborRows.reduce((a, r) => a + r.total_labor_cost, 0);

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Tax-friendly reports</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Organization-only summaries and CSV exports for your accountant — not tax or payroll advice.
        </p>
      </header>

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
        Reports are for organization only and are not tax, payroll, or accounting advice. Please review with a qualified tax professional.
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Range:</span>
          <Button variant="secondary" type="button" className="text-xs" onClick={() => handlePreset("month")}>
            This month
          </Button>
          <Button variant="secondary" type="button" className="text-xs" onClick={() => handlePreset("year")}>
            This year
          </Button>
          <Button variant="secondary" type="button" className="text-xs" onClick={() => handlePreset("lastYear")}>
            Last year
          </Button>
          <span className="text-xs text-slate-500 dark:text-slate-400">({rangeLabel})</span>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <div>
            <label className="mb-1 block text-xs text-slate-500" htmlFor="repStart">
              Start
            </label>
            <Input id="repStart" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500" htmlFor="repEnd">
              End
            </label>
            <Input id="repEnd" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <Button type="button" variant="secondary" onClick={handleCustomApply}>
            Apply custom range
          </Button>
        </div>
      </Card>

      {errorMessage ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage}</p>
      ) : null}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : profit ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Income received</p>
              <p className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">{formatMoney(profit.totalIncome)}</p>
              <p className="mt-1 text-xs text-slate-500">Payments in range</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Expenses</p>
              <p className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">{formatMoney(profit.totalExpenses)}</p>
              <p className="mt-1 text-xs text-slate-500">Expense dates in range</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Net profit</p>
              <p className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">{formatMoney(profit.netProfit)}</p>
              <p className="mt-1 text-xs text-slate-500">Income − expenses</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Sales tax on invoices</p>
              <p className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">{formatMoney(salesTaxSum)}</p>
              <p className="mt-1 text-xs text-slate-500">Sum of invoice tax_total</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Labor cost (job labor)</p>
              <p className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">{formatMoney(laborCostSum)}</p>
              <p className="mt-1 text-xs text-slate-500">By recorded labor lines</p>
            </Card>
          </div>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Income report</h3>
              <Button
                type="button"
                variant="secondary"
                className="text-xs"
                disabled={incomeRows.length === 0}
                onClick={() =>
                  exportToCsv(
                    `income-report-${startDate}-${endDate}.csv`,
                    incomeRows.map((r) => ({
                      invoice_number: r.invoice_number,
                      customer_name: r.customer_name,
                      payment_date: r.payment_date,
                      payment_method: r.payment_method ?? "",
                      amount: r.amount,
                      notes: r.notes ?? "",
                    })),
                  )
                }
              >
                Export CSV
              </Button>
            </div>
            <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                  <tr>
                    <th className="px-3 py-2">Invoice</th>
                    <th className="px-3 py-2">Customer</th>
                    <th className="px-3 py-2">Date</th>
                    <th className="px-3 py-2">Method</th>
                    <th className="px-3 py-2">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {incomeRows.length === 0 ? (
                    <tr>
                      <td className="px-3 py-4 text-slate-500" colSpan={5}>
                        No payments in this range.
                      </td>
                    </tr>
                  ) : (
                    incomeRows.map((r) => (
                      <tr key={r.payment_id}>
                        <td className="px-3 py-2">{r.invoice_number}</td>
                        <td className="px-3 py-2">{r.customer_name}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{r.payment_date}</td>
                        <td className="px-3 py-2">{r.payment_method ?? "—"}</td>
                        <td className="px-3 py-2">{formatMoney(r.amount)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Expense report</h3>
              <Button
                type="button"
                variant="secondary"
                className="text-xs"
                disabled={expenseDetail.length === 0}
                onClick={() =>
                  exportToCsv(
                    `expense-report-${startDate}-${endDate}.csv`,
                    expenseDetail.map((r) => ({
                      expense_date: r.expense_date,
                      category: r.category_name,
                      vendor: r.vendor ?? "",
                      description: r.description,
                      payment_method: r.payment_method ?? "",
                      amount: r.amount,
                      notes: r.notes ?? "",
                    })),
                  )
                }
              >
                Export detail CSV
              </Button>
            </div>
            <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300">By category</h4>
            <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                  <tr>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {categoryTotals.length === 0 ? (
                    <tr>
                      <td className="px-3 py-4 text-slate-500" colSpan={2}>
                        No expenses in this range.
                      </td>
                    </tr>
                  ) : (
                    categoryTotals.map((c) => (
                      <tr key={c.category_name}>
                        <td className="px-3 py-2">{c.category_name}</td>
                        <td className="px-3 py-2">{formatMoney(c.total)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <Button
              type="button"
              variant="ghost"
              className="text-xs"
              disabled={categoryTotals.length === 0}
              onClick={() =>
                exportToCsv(
                  `expense-by-category-${startDate}-${endDate}.csv`,
                  categoryTotals.map((c) => ({ category_name: c.category_name, total: c.total })),
                )
              }
            >
              Export category summary CSV
            </Button>

            <h4 className="mt-6 text-sm font-medium text-slate-700 dark:text-slate-300">Detail</h4>
            <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                  <tr>
                    <th className="px-3 py-2">Date</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Vendor</th>
                    <th className="px-3 py-2">Description</th>
                    <th className="px-3 py-2">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {expenseDetail.map((r) => (
                    <tr key={r.id}>
                      <td className="whitespace-nowrap px-3 py-2">{r.expense_date}</td>
                      <td className="px-3 py-2">{r.category_name}</td>
                      <td className="px-3 py-2">{r.vendor ?? "—"}</td>
                      <td className="max-w-xs truncate px-3 py-2">{r.description}</td>
                      <td className="px-3 py-2">{formatMoney(r.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Sales tax collected (invoice basis)</h3>
              <Button
                type="button"
                variant="secondary"
                className="text-xs"
                disabled={salesTaxRows.length === 0}
                onClick={() =>
                  exportToCsv(
                    `sales-tax-${startDate}-${endDate}.csv`,
                    salesTaxRows.map((r) => ({
                      invoice_number: r.invoice_number,
                      issue_date: r.issue_date,
                      customer_name: r.customer_name,
                      subtotal: r.subtotal,
                      tax_rate: r.tax_rate,
                      tax_total: r.tax_total,
                      invoice_total: r.total,
                    })),
                  )
                }
              >
                Export CSV
              </Button>
            </div>
            <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                  <tr>
                    <th className="px-3 py-2">Invoice</th>
                    <th className="px-3 py-2">Issue date</th>
                    <th className="px-3 py-2">Customer</th>
                    <th className="px-3 py-2">Subtotal</th>
                    <th className="px-3 py-2">Tax rate</th>
                    <th className="px-3 py-2">Tax</th>
                    <th className="px-3 py-2">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {salesTaxRows.length === 0 ? (
                    <tr>
                      <td className="px-3 py-4 text-slate-500" colSpan={7}>
                        No invoices issued in this range.
                      </td>
                    </tr>
                  ) : (
                    salesTaxRows.map((r) => (
                      <tr key={`${r.invoice_number}-${r.issue_date}`}>
                        <td className="px-3 py-2">{r.invoice_number}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{r.issue_date}</td>
                        <td className="px-3 py-2">{r.customer_name}</td>
                        <td className="px-3 py-2">{formatMoney(r.subtotal)}</td>
                        <td className="px-3 py-2">{r.tax_rate}</td>
                        <td className="px-3 py-2">{formatMoney(r.tax_total)}</td>
                        <td className="px-3 py-2">{formatMoney(r.total)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Labor cost summary</h3>
              <Button
                type="button"
                variant="secondary"
                className="text-xs"
                disabled={laborRows.length === 0}
                onClick={() =>
                  exportToCsv(
                    `labor-cost-${startDate}-${endDate}.csv`,
                    laborRows.map((r) => ({
                      team_member_name: r.team_member_name,
                      total_hours: r.total_hours,
                      avg_hourly_rate: r.avg_hourly_rate,
                      total_labor_cost: r.total_labor_cost,
                    })),
                  )
                }
              >
                Export CSV
              </Button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Uses job labor rows whose recorded timestamp falls in the selected range (UTC).
            </p>
            <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                  <tr>
                    <th className="px-3 py-2">Team member</th>
                    <th className="px-3 py-2">Hours</th>
                    <th className="px-3 py-2">Avg rate</th>
                    <th className="px-3 py-2">Labor cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {laborRows.length === 0 ? (
                    <tr>
                      <td className="px-3 py-4 text-slate-500" colSpan={4}>
                        No labor rows recorded in this range.
                      </td>
                    </tr>
                  ) : (
                    laborRows.map((r, idx) => (
                      <tr key={`${r.team_member_name}-${idx}`}>
                        <td className="px-3 py-2">{r.team_member_name}</td>
                        <td className="px-3 py-2">{r.total_hours}</td>
                        <td className="px-3 py-2">{formatMoney(r.avg_hourly_rate)}</td>
                        <td className="px-3 py-2">{formatMoney(r.total_labor_cost)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
