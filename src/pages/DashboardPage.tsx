import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Spinner } from "../components/ui/Spinner";
import { InvoiceStatusBadge, JobStatusBadge } from "../components/StatusBadge";
import { getDashboardData } from "../features/service-business/dashboardService";
import { formatMoney } from "../utils/money";

export function DashboardPage() {
  const [data, setData] = useState<Awaited<ReturnType<typeof getDashboardData>> | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setErrorMessage(null);
        const next = await getDashboardData();
        if (!cancelled) setData(next);
      } catch (e) {
        if (!cancelled) setErrorMessage(e instanceof Error ? e.message : "Unable to load dashboard.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-1 justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (errorMessage || !data) {
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage ?? "Unable to load."}</p>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Overview of jobs, invoices, income, and expenses for this calendar month.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Active jobs</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{data.activeJobsCount}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Pending or in progress</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Unpaid invoices</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{data.unpaidInvoicesCount}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Draft, sent, or overdue</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Income this month</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{formatMoney(data.revenueThisMonth)}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Payments received</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Expenses this month</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{formatMoney(data.expensesThisMonth)}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            <Link to="/expenses" className="underline">
              View expenses
            </Link>
          </p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Net profit this month</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{formatMoney(data.netProfitThisMonth)}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Income minus expenses (organizational)</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Sales tax on invoices</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{formatMoney(data.salesTaxCollectedThisMonth)}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Sum of tax_total issued{" "}
            <Link to="/reports" className="underline">
              Reports
            </Link>
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Recent jobs</h3>
            <Link to="/jobs" className="text-sm font-medium text-slate-700 underline dark:text-slate-300">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recentJobs.length === 0 ? (
              <li className="py-2 text-sm text-slate-500 dark:text-slate-400">No jobs yet.</li>
            ) : (
              data.recentJobs.map((job) => (
                <li key={job.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <Link to={`/jobs/${job.id}`} className="font-medium text-slate-900 hover:underline dark:text-slate-100">
                      {job.title}
                    </Link>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{job.customers?.full_name ?? "Customer"}</p>
                  </div>
                  <JobStatusBadge status={job.status} />
                </li>
              ))
            )}
          </ul>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Recent invoices</h3>
            <Link to="/invoices" className="text-sm font-medium text-slate-700 underline dark:text-slate-300">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recentInvoices.length === 0 ? (
              <li className="py-2 text-sm text-slate-500 dark:text-slate-400">No invoices yet.</li>
            ) : (
              data.recentInvoices.map((inv) => (
                <li key={inv.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <Link to={`/invoices/${inv.id}`} className="font-medium text-slate-900 hover:underline dark:text-slate-100">
                      {inv.invoice_number}
                    </Link>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{inv.customers?.full_name ?? "Customer"}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center">
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{formatMoney(inv.total)}</span>
                    <InvoiceStatusBadge status={inv.status} />
                  </div>
                </li>
              ))
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}
