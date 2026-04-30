import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { fieldClassName } from "../components/formStyles";
import { listExpenseCategories } from "../features/service-business/expenseCategoryService";
import { deleteExpense, getExpense, updateExpense } from "../features/service-business/expenseService";
import type { ExpenseCategory } from "../types/serviceBusiness";

const paymentMethods = ["Card", "Cash", "Check", "ACH", "Other", ""];

export function ExpenseDetailPage() {
  const { expenseId } = useParams<{ expenseId: string }>();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [expense_category_id, setCategoryId] = useState("");
  const [expense_date, setExpenseDate] = useState("");
  const [vendor, setVendor] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [payment_method, setPaymentMethod] = useState("");
  const [receipt_url, setReceiptUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void (async () => {
      if (!expenseId) {
        setFetchError("Missing expense id.");
        setIsLoading(false);
        return;
      }
      try {
        const [ex, cats] = await Promise.all([getExpense(expenseId), listExpenseCategories()]);
        setCategories(cats);
        setExpenseDate(ex.expense_date);
        setCategoryId(ex.expense_category_id ?? "");
        setVendor(ex.vendor ?? "");
        setDescription(ex.description);
        setAmount(String(ex.amount));
        setPaymentMethod(ex.payment_method ?? "");
        setReceiptUrl(ex.receipt_url ?? "");
        setNotes(ex.notes ?? "");
      } catch (e) {
        setFetchError(e instanceof Error ? e.message : "Unable to load expense.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [expenseId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!expenseId) return;
    const desc = description.trim();
    if (desc.length < 2) {
      setErrorMessage("Description must be at least 2 characters.");
      return;
    }
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt < 0) {
      setErrorMessage("Enter a valid amount.");
      return;
    }
    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      await updateExpense(expenseId, {
        expense_category_id: expense_category_id || null,
        expense_date,
        vendor: vendor.trim() || null,
        description: desc,
        amount: amt,
        payment_method: payment_method || null,
        receipt_url: receipt_url.trim() || null,
        notes: notes.trim() || null,
      });
      navigate("/expenses");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to save.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!expenseId) return;
    if (!window.confirm("Delete this expense?")) return;
    try {
      await deleteExpense(expenseId);
      navigate("/expenses");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to delete.");
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (fetchError) {
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{fetchError}</p>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Edit expense</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          <Link to="/expenses" className="font-medium text-slate-700 underline dark:text-slate-300">
            Expenses
          </Link>
        </p>
      </header>

      <Card>
        <form className="space-y-4" onSubmit={handleSubmit}>
          {errorMessage ? (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage}</p>
          ) : null}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="expense_date">
              Date *
            </label>
            <Input id="expense_date" type="date" value={expense_date} onChange={(e) => setExpenseDate(e.target.value)} required />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="category">
              Category
            </label>
            <select id="category" className={fieldClassName} value={expense_category_id} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="vendor">
              Vendor
            </label>
            <Input id="vendor" value={vendor} onChange={(e) => setVendor(e.target.value)} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="description">
              Description *
            </label>
            <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="amount">
                Amount *
              </label>
              <Input id="amount" type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="payment_method">
                Payment method
              </label>
              <select id="payment_method" className={fieldClassName} value={payment_method} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="">—</option>
                {paymentMethods.filter(Boolean).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="receipt_url">
              Receipt URL
            </label>
            <Input id="receipt_url" type="url" value={receipt_url} onChange={(e) => setReceiptUrl(e.target.value)} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="notes">
              Notes
            </label>
            <textarea id="notes" rows={2} className={fieldClassName} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save changes"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/expenses")}>
              Back
            </Button>
            <Button type="button" variant="danger" onClick={() => void handleDelete()}>
              Delete
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
