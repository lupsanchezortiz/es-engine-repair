import type { FormEvent } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { fieldClassName } from "../components/formStyles";
import { createCustomer } from "../features/service-business/customerService";

export function CustomersNewPage() {
  const navigate = useNavigate();
  const [full_name, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    const name = full_name.trim();
    if (name.length < 2) {
      setErrorMessage("Name must be at least 2 characters.");
      return;
    }
    try {
      setIsSubmitting(true);
      const row = await createCustomer({
        full_name: name,
        phone: phone.trim() || null,
        email: email.trim() || null,
        address: address.trim() || null,
        notes: notes.trim() || null,
      });
      navigate(`/customers/${row.id}`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to create customer.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">New customer</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Add a client record for jobs and billing.</p>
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
              {isSubmitting ? "Saving…" : "Create customer"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/customers")}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
