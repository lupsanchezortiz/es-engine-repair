import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { fieldClassName } from "../components/formStyles";
import { deleteCustomer, getCustomerById, updateCustomer } from "../features/service-business/customerService";
import type { Customer } from "../types/serviceBusiness";

export function CustomerDetailPage() {
  const { customerId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [full_name, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void (async () => {
      if (!customerId) {
        setErrorMessage("Missing customer id.");
        setIsLoading(false);
        return;
      }
      try {
        const row = await getCustomerById(customerId);
        setCustomer(row);
        setFullName(row.full_name);
        setPhone(row.phone ?? "");
        setEmail(row.email ?? "");
        setAddress(row.address ?? "");
        setNotes(row.notes ?? "");
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : "Unable to load customer.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [customerId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!customerId) return;
    setErrorMessage(null);
    const name = full_name.trim();
    if (name.length < 2) {
      setErrorMessage("Name must be at least 2 characters.");
      return;
    }
    try {
      setIsSubmitting(true);
      await updateCustomer(customerId, {
        full_name: name,
        phone: phone.trim() || null,
        email: email.trim() || null,
        address: address.trim() || null,
        notes: notes.trim() || null,
      });
      navigate("/customers");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to save.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!customerId || !customer) return;
    const ok = window.confirm(`Delete customer “${customer.full_name}”? This may fail if jobs reference them.`);
    if (!ok) return;
    try {
      await deleteCustomer(customerId);
      navigate("/customers");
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

  if (!customerId || !customer) {
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
        {errorMessage ?? "Customer not found."}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Edit customer</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            <Link to="/customers" className="font-medium text-slate-700 underline dark:text-slate-300">
              Customers
            </Link>
            <span className="mx-1 text-slate-400">/</span>
            {customer.full_name}
          </p>
        </div>
      </header>

      <Card>
        <form className="space-y-4" onSubmit={handleSubmit}>
          {errorMessage ? (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage}</p>
          ) : null}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="full_name">
              Full name *
            </label>
            <Input id="full_name" value={full_name} onChange={(e) => setFullName(e.target.value)} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="phone">
                Phone
              </label>
              <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="email">
                Email
              </label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="address">
              Address
            </label>
            <textarea
              id="address"
              rows={2}
              className={fieldClassName}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="notes">
              Notes
            </label>
            <textarea id="notes" rows={3} className={fieldClassName} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save changes"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/customers")}>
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
