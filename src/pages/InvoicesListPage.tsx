import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Spinner } from "../components/ui/Spinner";
import { InvoiceStatusBadge } from "../components/StatusBadge";
import { getInvoicesList } from "../features/service-business/invoiceService";
import type { Customer, Invoice } from "../types/serviceBusiness";
import { formatMoney } from "../utils/money";

type Row = Invoice & { customers: Pick<Customer, "full_name"> | null };

export function InvoicesListPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<Row[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        setErrorMessage(null);
        const data = await getInvoicesList();
        setRows(data);
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : "Unable to load invoices.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-1 justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Invoices</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Create invoices from a job’s detail page — line items are snapshotted for printing.</p>
      </header>

      {errorMessage ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage}</p>
      ) : null}

      {rows.length === 0 ? (
        <EmptyState
          title="No invoices yet"
          description="Open a job, add materials and labor, then use “Create invoice from job”."
          actionLabel="Go to jobs"
          onAction={() => navigate("/jobs")}
        />
      ) : (
        <div className="overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Number</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
              {rows.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{inv.invoice_number}</td>
                  <td className="px-4 py-3">{inv.customers?.full_name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <InvoiceStatusBadge status={inv.status} />
                  </td>
                  <td className="px-4 py-3">{formatMoney(inv.total)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/invoices/${inv.id}`}>
                      <Button variant="secondary" className="px-3 py-1 text-xs">
                        Open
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
