import type { FormEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { InvoiceStatusBadge } from "../components/StatusBadge";
import { fieldClassName } from "../components/formStyles";
import { deleteInvoice, getInvoiceById, updateInvoiceHeader } from "../features/service-business/invoiceService";
import { createPayment, deletePayment } from "../features/service-business/paymentService";
import type { InvoiceStatus, InvoiceWithRelations, Payment } from "../types/serviceBusiness";
import { formatMoney } from "../utils/money";

const invoiceStatuses: InvoiceStatus[] = ["draft", "sent", "paid", "overdue", "cancelled"];

const paymentMethods = ["Card", "Cash", "Check", "ACH", "Other"];

export function InvoiceDetailPage() {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const navigate = useNavigate();
  const [inv, setInv] = useState<InvoiceWithRelations | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [status, setStatus] = useState<InvoiceStatus>("draft");
  const [issue_date, setIssueDate] = useState("");
  const [due_date, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [payMethod, setPayMethod] = useState("Card");
  const [payNotes, setPayNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  const refresh = useCallback(async () => {
    if (!invoiceId) return;
    const full = await getInvoiceById(invoiceId);
    setInv(full);
    setStatus(full.status);
    setIssueDate(full.issue_date);
    setDueDate(full.due_date ?? "");
    setNotes(full.notes ?? "");
    setPayments(full.payments);
  }, [invoiceId]);

  useEffect(() => {
    void (async () => {
      if (!invoiceId) {
        setErrorMessage("Missing invoice id.");
        setIsLoading(false);
        return;
      }
      try {
        await refresh();
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : "Unable to load invoice.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [invoiceId, refresh]);

  const paidTotal = useMemo(() => payments.reduce((a, p) => a + p.amount, 0), [payments]);
  const balanceDue = inv ? Math.max(0, inv.total - paidTotal) : 0;

  async function handleSaveMeta(e: FormEvent) {
    e.preventDefault();
    if (!invoiceId) return;
    try {
      setIsSaving(true);
      await updateInvoiceHeader(invoiceId, {
        status,
        issue_date,
        due_date: due_date.trim() || null,
        notes: notes.trim() || null,
      });
      await refresh();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to save.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAddPayment(e: FormEvent) {
    e.preventDefault();
    if (!invoiceId) return;
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setErrorMessage("Enter a positive payment amount.");
      return;
    }
    try {
      setIsPaying(true);
      setErrorMessage(null);
      await createPayment({
        invoice_id: invoiceId,
        amount: amt,
        payment_date: payDate,
        payment_method: payMethod || null,
        notes: payNotes.trim() || null,
      });
      setPayAmount("");
      setPayNotes("");
      await refresh();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to record payment.");
    } finally {
      setIsPaying(false);
    }
  }

  async function handleRemovePayment(id: string) {
    if (!window.confirm("Remove this payment record?")) return;
    try {
      await deletePayment(id);
      await refresh();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to delete payment.");
    }
  }

  async function handleDeleteInvoice() {
    if (!inv) return;
    if (!window.confirm(`Delete invoice ${inv.invoice_number}?`)) return;
    try {
      await deleteInvoice(inv.id);
      navigate("/invoices");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to delete invoice.");
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (!invoiceId || !inv) {
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
        {errorMessage ?? "Invoice not found."}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{inv.invoice_number}</h2>
            <InvoiceStatusBadge status={inv.status} />
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            <Link to="/invoices" className="font-medium text-slate-700 underline dark:text-slate-300">
              Invoices
            </Link>
            <span className="mx-1 text-slate-400">/</span>
            {inv.customers?.full_name ?? "Customer"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/invoices/${inv.id}/print`} target="_blank" rel="noreferrer">
            <Button variant="secondary">Print / PDF</Button>
          </Link>
          <Button variant="danger" type="button" onClick={() => void handleDeleteInvoice()}>
            Delete
          </Button>
        </div>
      </header>

      {errorMessage ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage}</p>
      ) : null}

      <Card>
        <form className="space-y-4" onSubmit={handleSaveMeta}>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="status">
                Status
              </label>
              <select id="status" className={fieldClassName} value={status} onChange={(e) => setStatus(e.target.value as InvoiceStatus)}>
                {invoiceStatuses.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="issue_date">
                Issue date
              </label>
              <Input id="issue_date" type="date" value={issue_date} onChange={(e) => setIssueDate(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="due_date">
                Due date
              </label>
              <Input id="due_date" type="date" value={due_date} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="notes">
                Notes
              </label>
              <Input id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Saving…" : "Save details"}
          </Button>
        </form>
      </Card>

      <Card className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Job</h3>
        {inv.jobs ? (
          <p className="text-sm text-slate-700 dark:text-slate-300">
            <span className="font-medium">{inv.jobs.title}</span>
            {inv.jobs.description ? <span className="text-slate-500"> — {inv.jobs.description}</span> : null}
          </p>
        ) : (
          <p className="text-sm text-slate-500">—</p>
        )}
        {inv.job_id ? (
          <Link className="text-sm font-medium text-slate-700 underline dark:text-slate-300" to={`/jobs/${inv.job_id}`}>
            View job
          </Link>
        ) : null}
      </Card>

      <Card className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Materials (snapshot)</h3>
        <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Qty</th>
                <th className="px-3 py-2">Unit price</th>
                <th className="px-3 py-2">Line</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {inv.invoice_material_lines.length === 0 ? (
                <tr>
                  <td className="px-3 py-3 text-slate-500" colSpan={4}>
                    No material lines.
                  </td>
                </tr>
              ) : (
                inv.invoice_material_lines.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2">{m.name}</td>
                    <td className="px-3 py-2">{m.quantity}</td>
                    <td className="px-3 py-2">{formatMoney(m.unit_price)}</td>
                    <td className="px-3 py-2">{formatMoney(m.quantity * m.unit_price)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Labor (snapshot)</h3>
        <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2">Team member</th>
                <th className="px-3 py-2">Description</th>
                <th className="px-3 py-2">Hours</th>
                <th className="px-3 py-2">Rate</th>
                <th className="px-3 py-2">Line</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {inv.invoice_labor_lines.length === 0 ? (
                <tr>
                  <td className="px-3 py-3 text-slate-500" colSpan={5}>
                    No labor lines.
                  </td>
                </tr>
              ) : (
                inv.invoice_labor_lines.map((l) => (
                  <tr key={l.id}>
                    <td className="px-3 py-2">{l.team_member_name}</td>
                    <td className="px-3 py-2">{l.description ?? "—"}</td>
                    <td className="px-3 py-2">{l.hours}</td>
                    <td className="px-3 py-2">{formatMoney(l.hourly_rate)}</td>
                    <td className="px-3 py-2">{formatMoney(l.hours * l.hourly_rate)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Totals</h3>
        <dl className="grid max-w-md gap-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Subtotal</dt>
            <dd className="font-medium">{formatMoney(inv.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Tax ({(inv.tax_rate * 100).toFixed(2)}%)</dt>
            <dd className="font-medium">{formatMoney(inv.tax_total)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Discount</dt>
            <dd className="font-medium">−{formatMoney(inv.discount_total)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-slate-200 pt-2 dark:border-slate-800">
            <dt className="font-semibold text-slate-900 dark:text-slate-100">Total</dt>
            <dd className="font-semibold">{formatMoney(inv.total)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Amount paid</dt>
            <dd className="font-medium">{formatMoney(paidTotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Balance due</dt>
            <dd className="font-medium">{formatMoney(balanceDue)}</dd>
          </div>
        </dl>
      </Card>

      <Card className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Payments</h3>
        <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Amount</th>
                <th className="px-3 py-2">Method</th>
                <th className="px-3 py-2">Notes</th>
                <th className="px-3 py-2 text-right"> </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {payments.length === 0 ? (
                <tr>
                  <td className="px-3 py-3 text-slate-500" colSpan={5}>
                    No payments recorded.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2 whitespace-nowrap">{p.payment_date}</td>
                    <td className="px-3 py-2">{formatMoney(p.amount)}</td>
                    <td className="px-3 py-2">{p.payment_method ?? "—"}</td>
                    <td className="px-3 py-2">{p.notes ?? "—"}</td>
                    <td className="px-3 py-2 text-right">
                      <Button type="button" variant="ghost" className="text-xs text-red-600 dark:text-red-400" onClick={() => void handleRemovePayment(p.id)}>
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <form className="grid gap-3 rounded-lg border border-dashed border-slate-200 p-3 dark:border-slate-700 sm:grid-cols-2 lg:grid-cols-6" onSubmit={handleAddPayment}>
          <div>
            <label className="mb-1 block text-xs text-slate-500" htmlFor="pay_amt">
              Amount
            </label>
            <Input id="pay_amt" type="number" step="0.01" min="0" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500" htmlFor="pay_date">
              Date
            </label>
            <Input id="pay_date" type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500" htmlFor="pay_method">
              Method
            </label>
            <select id="pay_method" className={fieldClassName} value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
              {paymentMethods.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-slate-500" htmlFor="pay_notes">
              Notes
            </label>
            <Input id="pay_notes" value={payNotes} onChange={(e) => setPayNotes(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Button type="submit" variant="secondary" className="w-full" disabled={isPaying}>
              {isPaying ? "Saving…" : "Add payment"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
