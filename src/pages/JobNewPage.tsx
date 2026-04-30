import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { fieldClassName } from "../components/formStyles";
import { getCustomers } from "../features/service-business/customerService";
import { createJob } from "../features/service-business/jobService";
import type { Customer, JobStatus } from "../types/serviceBusiness";

const statuses: JobStatus[] = ["pending", "in_progress", "completed", "cancelled"];

export function JobNewPage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customer_id, setCustomerId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<JobStatus>("pending");
  const [start_date, setStartDate] = useState("");
  const [completed_date, setCompletedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const rows = await getCustomers();
        setCustomers(rows);
        if (rows[0]) setCustomerId(rows[0].id);
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : "Unable to load customers.");
      } finally {
        setIsLoadingList(false);
      }
    })();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    const t = title.trim();
    if (t.length < 2) {
      setErrorMessage("Title must be at least 2 characters.");
      return;
    }
    if (!customer_id) {
      setErrorMessage("Select a customer.");
      return;
    }
    try {
      setIsSubmitting(true);
      const job = await createJob({
        customer_id,
        title: t,
        description: description.trim() || null,
        status,
        start_date: start_date.trim() || null,
        completed_date: completed_date.trim() || null,
        notes: notes.trim() || null,
      });
      navigate(`/jobs/${job.id}`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to create job.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoadingList) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">New job</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Create a work order for a customer.</p>
      </header>

      <Card>
        <form className="space-y-4" onSubmit={handleSubmit}>
          {errorMessage ? (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage}</p>
          ) : null}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="customer_id">
              Customer *
            </label>
            <select
              id="customer_id"
              className={fieldClassName}
              value={customer_id}
              onChange={(e) => setCustomerId(e.target.value)}
              required
            >
              <option value="" disabled>
                Select…
              </option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name}
                </option>
              ))}
            </select>
            {customers.length === 0 ? (
              <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">Add a customer first.</p>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="title">
              Title *
            </label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="description">
              Description
            </label>
            <textarea id="description" rows={3} className={fieldClassName} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="status">
              Status
            </label>
            <select id="status" className={fieldClassName} value={status} onChange={(e) => setStatus(e.target.value as JobStatus)}>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="start_date">
                Start date
              </label>
              <Input id="start_date" type="date" value={start_date} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="completed_date">
                Completed date
              </label>
              <Input id="completed_date" type="date" value={completed_date} onChange={(e) => setCompletedDate(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="notes">
              Notes
            </label>
            <textarea id="notes" rows={2} className={fieldClassName} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSubmitting || customers.length === 0}>
              {isSubmitting ? "Creating…" : "Create job"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/jobs")}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
