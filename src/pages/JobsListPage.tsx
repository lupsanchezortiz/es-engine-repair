import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { JobStatusBadge } from "../components/StatusBadge";
import { getJobsWithCustomers } from "../features/service-business/jobService";
import type { JobWithCustomer } from "../types/serviceBusiness";

export function JobsListPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<JobWithCustomer[]>([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        setErrorMessage(null);
        const rows = await getJobsWithCustomers();
        setJobs(rows);
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : "Unable to load jobs.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        (j.customers?.full_name && j.customers.full_name.toLowerCase().includes(q)),
    );
  }, [jobs, query]);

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
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Jobs</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Work orders linked to customers — materials and labor live on each job.</p>
        </div>
        <Button onClick={() => navigate("/jobs/new")}>New job</Button>
      </header>

      {errorMessage ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage}</p>
      ) : null}

      <div className="max-w-md">
        <Input placeholder="Search by title or customer…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={jobs.length === 0 ? "No jobs yet" : "No matches"}
          description={jobs.length === 0 ? "Create a job to track materials, labor, and invoicing." : "Try a different search."}
          actionLabel={jobs.length === 0 ? "Create job" : undefined}
          onAction={jobs.length === 0 ? () => navigate("/jobs/new") : undefined}
        />
      ) : (
        <div className="overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Job</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
              {filtered.map((j) => (
                <tr key={j.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{j.title}</td>
                  <td className="px-4 py-3">{j.customers?.full_name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <JobStatusBadge status={j.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/jobs/${j.id}`}>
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
