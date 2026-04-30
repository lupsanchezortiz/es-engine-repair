import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Spinner } from "../components/ui/Spinner";
import { getInvoiceById } from "../features/service-business/invoiceService";
import type { InvoiceWithRelations } from "../types/serviceBusiness";
import { formatMoney } from "../utils/money";

export function InvoicePrintPage() {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const [inv, setInv] = useState<InvoiceWithRelations | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      if (!invoiceId) {
        setErrorMessage("Missing invoice id.");
        setIsLoading(false);
        return;
      }
      try {
        const full = await getInvoiceById(invoiceId);
        setInv(full);
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : "Unable to load invoice.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [invoiceId]);

  const paidTotal = useMemo(() => (inv?.payments ?? []).reduce((a, p) => a + p.amount, 0), [inv]);
  const balanceDue = inv ? Math.max(0, inv.total - paidTotal) : 0;

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (!inv) {
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
        {errorMessage ?? "Invoice not found."}
      </p>
    );
  }

  return (
    <div id="invoice-print-root" className="mx-auto max-w-3xl space-y-8 print:max-w-none print:px-0">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to={`/invoices/${inv.id}`} className="text-sm font-medium text-slate-700 underline dark:text-slate-300">
          ← Back to invoice
        </Link>
        <Button type="button" onClick={() => window.print()}>
          Print
        </Button>
      </div>

      <header className="border-b border-slate-200 pb-6 dark:border-slate-700">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Service Business Invoice Tracker</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">Invoice</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{inv.invoice_number}</p>
        <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Bill to</p>
            <p className="mt-1 font-medium text-slate-900 dark:text-slate-100">{inv.customers?.full_name ?? "Customer"}</p>
            {inv.customers?.address ? <p className="mt-1 whitespace-pre-line text-slate-700 dark:text-slate-300">{inv.customers.address}</p> : null}
            {inv.customers?.email ? <p className="mt-1 text-slate-600 dark:text-slate-400">{inv.customers.email}</p> : null}
            {inv.customers?.phone ? <p className="mt-1 text-slate-600 dark:text-slate-400">{inv.customers.phone}</p> : null}
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase text-slate-500">Dates</p>
            <p className="mt-1 text-slate-700 dark:text-slate-300">
              Issue: <span className="font-medium">{inv.issue_date}</span>
            </p>
            {inv.due_date ? (
              <p className="mt-1 text-slate-700 dark:text-slate-300">
                Due: <span className="font-medium">{inv.due_date}</span>
              </p>
            ) : null}
          </div>
        </div>
      </header>

      {inv.jobs ? (
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Job</h2>
          <p className="mt-2 font-medium text-slate-900 dark:text-slate-100">{inv.jobs.title}</p>
          {inv.jobs.description ? <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{inv.jobs.description}</p> : null}
        </section>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Materials</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="py-2 pr-2">Description</th>
              <th className="py-2 pr-2">Qty</th>
              <th className="py-2 pr-2">Price</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {inv.invoice_material_lines.map((m) => (
              <tr key={m.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="py-2 pr-2">{m.name}</td>
                <td className="py-2 pr-2">{m.quantity}</td>
                <td className="py-2 pr-2">{formatMoney(m.unit_price)}</td>
                <td className="py-2 text-right">{formatMoney(m.quantity * m.unit_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Labor</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="py-2 pr-2">Team member</th>
              <th className="py-2 pr-2">Description</th>
              <th className="py-2 pr-2">Hours</th>
              <th className="py-2 pr-2">Rate</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {inv.invoice_labor_lines.map((l) => (
              <tr key={l.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="py-2 pr-2">{l.team_member_name}</td>
                <td className="py-2 pr-2">{l.description ?? "—"}</td>
                <td className="py-2 pr-2">{l.hours}</td>
                <td className="py-2 pr-2">{formatMoney(l.hourly_rate)}</td>
                <td className="py-2 text-right">{formatMoney(l.hours * l.hourly_rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="flex flex-col items-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">
        <div className="w-full max-w-xs space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Subtotal</span>
            <span className="font-medium">{formatMoney(inv.subtotal)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Tax</span>
            <span className="font-medium">{formatMoney(inv.tax_total)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Discount</span>
            <span className="font-medium">−{formatMoney(inv.discount_total)}</span>
          </div>
          <div className="flex justify-between gap-4 border-t border-slate-200 pt-2 text-base font-semibold dark:border-slate-700">
            <span>Total</span>
            <span>{formatMoney(inv.total)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Amount paid</span>
            <span className="font-medium">{formatMoney(paidTotal)}</span>
          </div>
          <div className="flex justify-between gap-4 text-base font-semibold">
            <span>Balance due</span>
            <span>{formatMoney(balanceDue)}</span>
          </div>
        </div>
        {inv.notes ? <p className="max-w-xl text-right text-sm text-slate-600 dark:text-slate-400">{inv.notes}</p> : null}
      </section>
    </div>
  );
}
