import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { listExpenses } from "../features/service-business/expenseService";
import type { ExpenseWithCategory } from "../types/serviceBusiness";
import { exportToCsv } from "../utils/csv";
import { formatMoney } from "../utils/money";

export function ExpensesListPage() {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState<ExpenseWithCategory[]>([]);
  const [query, setQuery] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setErrorMessage(null);
      setIsLoading(true);
      const rows = await listExpenses(
        fromDate || toDate
          ? {
              startDate: fromDate || undefined,
              endDate: toDate || undefined,
            }
          : undefined,
      );
      setExpenses(rows);
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : "Unable to load expenses.");
    } finally {
      setIsLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return expenses;
    return expenses.filter((ex) => {
      const cat = ex.expense_categories?.name ?? "";
      const vend = ex.vendor ?? "";
      return (
        ex.description.toLowerCase().includes(q) ||
        vend.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q)
      );
    });
  }, [expenses, query]);

  const visibleTotal = useMemo(() => filtered.reduce((a, e) => a + e.amount, 0), [filtered]);

  function handleExportCsv() {
    const rows = filtered.map((e) => ({
      expense_date: e.expense_date,
      category: e.expense_categories?.name ?? "",
      vendor: e.vendor ?? "",
      description: e.description,
      payment_method: e.payment_method ?? "",
      amount: e.amount,
      notes: e.notes ?? "",
    }));
    exportToCsv(`expenses-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  }

  if (isLoading) {
    return (
      <div className="flex flex-1 justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Expenses</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Record costs for your records — export CSV for your accountant.{" "}
            <Link to="/expense-categories" className="font-medium text-slate-700 underline dark:text-slate-300">
              Manage categories
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => handleExportCsv()} disabled={filtered.length === 0}>
            Export CSV
          </Button>
          <Button onClick={() => navigate("/expenses/new")}>Add expense</Button>
        </div>
      </header>

      {errorMessage ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage}</p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="grid max-w-md flex-1 gap-2 sm:max-w-none sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400" htmlFor="fromDate">
              From
            </label>
            <Input id="fromDate" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400" htmlFor="toDate">
              To
            </label>
            <Input id="toDate" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
        </div>
        <Button variant="ghost" className="self-start sm:self-end" type="button" onClick={() => { setFromDate(""); setToDate(""); }}>
          Clear dates
        </Button>
      </div>

      <div className="max-w-md">
        <Input placeholder="Search vendor, description, category…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-400">
        Total (visible rows): <span className="font-semibold text-slate-900 dark:text-slate-100">{formatMoney(visibleTotal)}</span>
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          title={expenses.length === 0 ? "No expenses yet" : "No matches"}
          description={expenses.length === 0 ? "Add expenses to track costs alongside your invoice income." : "Adjust filters or search."}
          actionLabel={expenses.length === 0 ? "Add expense" : undefined}
          onAction={expenses.length === 0 ? () => navigate("/expenses/new") : undefined}
        />
      ) : (
        <div className="overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Vendor</th>
                <th className="px-4 py-3 font-semibold">Description</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
              {filtered.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="whitespace-nowrap px-4 py-3">{e.expense_date}</td>
                  <td className="px-4 py-3">{e.expense_categories?.name ?? "—"}</td>
                  <td className="px-4 py-3">{e.vendor ?? "—"}</td>
                  <td className="max-w-xs truncate px-4 py-3">{e.description}</td>
                  <td className="px-4 py-3 font-medium">{formatMoney(e.amount)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/expenses/${e.id}`}>
                      <Button variant="secondary" className="px-3 py-1 text-xs">
                        Edit
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
