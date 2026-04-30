import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { JobStatusBadge } from "../components/StatusBadge";
import { fieldClassName } from "../components/formStyles";
import { getCustomers } from "../features/service-business/customerService";
import { deleteJob, getJobById, updateJob } from "../features/service-business/jobService";
import { createJobLabor, deleteJobLabor, getLaborForJob } from "../features/service-business/jobLaborService";
import { createJobMaterial, deleteJobMaterial, getMaterialsForJob } from "../features/service-business/jobMaterialService";
import { createInvoiceFromJob } from "../features/service-business/invoiceService";
import { getTeamMembers } from "../features/service-business/teamMemberService";
import type { Customer, JobLaborWithMember, JobMaterial, JobStatus, JobWithCustomer, TeamMember } from "../types/serviceBusiness";
import { formatMoney } from "../utils/money";

const jobStatuses: JobStatus[] = ["pending", "in_progress", "completed", "cancelled"];

export function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();

  const [job, setJob] = useState<JobWithCustomer | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [materials, setMaterials] = useState<JobMaterial[]>([]);
  const [laborRows, setLaborRows] = useState<JobLaborWithMember[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);

  const [title, setTitle] = useState("");
  const [customer_id, setCustomerId] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<JobStatus>("pending");
  const [start_date, setStartDate] = useState("");
  const [completed_date, setCompletedDate] = useState("");
  const [notes, setNotes] = useState("");

  const [matName, setMatName] = useState("");
  const [matQty, setMatQty] = useState("1");
  const [matCost, setMatCost] = useState("0");
  const [matPrice, setMatPrice] = useState("0");

  const [labMemberId, setLabMemberId] = useState("");
  const [labDesc, setLabDesc] = useState("");
  const [labHours, setLabHours] = useState("1");
  const [labRate, setLabRate] = useState("0");

  const [taxRate, setTaxRate] = useState("0");
  const [discount, setDiscount] = useState("0");
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState("");
  const [invNotes, setInvNotes] = useState("");
  const [invStatus, setInvStatus] = useState<"draft" | "sent">("draft");

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingJob, setIsSavingJob] = useState(false);
  const [isAddingMat, setIsAddingMat] = useState(false);
  const [isAddingLab, setIsAddingLab] = useState(false);
  const [isInvoicing, setIsInvoicing] = useState(false);

  const load = useCallback(async () => {
    if (!jobId) return;
    const [j, mats, lab, tm, cust] = await Promise.all([
      getJobById(jobId),
      getMaterialsForJob(jobId),
      getLaborForJob(jobId),
      getTeamMembers(),
      getCustomers(),
    ]);
    setJob(j);
    setTitle(j.title);
    setCustomerId(j.customer_id);
    setDescription(j.description ?? "");
    setStatus(j.status);
    setStartDate(j.start_date ?? "");
    setCompletedDate(j.completed_date ?? "");
    setNotes(j.notes ?? "");
    setMaterials(mats);
    setLaborRows(lab);
    setTeamMembers(tm.filter((t) => t.is_active));
    setCustomers(cust);
  }, [jobId]);

  useEffect(() => {
    if (teamMembers.length === 0) return;
    const ok = teamMembers.some((x) => x.id === labMemberId);
    const first = teamMembers[0];
    if (!ok && first) {
      setLabMemberId(first.id);
      setLabRate(String(first.hourly_rate));
    }
  }, [teamMembers, labMemberId]);

  useEffect(() => {
    if (!jobId) {
      setErrorMessage("Missing job id.");
      setIsLoading(false);
      return;
    }
    void (async () => {
      try {
        setErrorMessage(null);
        await load();
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : "Unable to load job.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [jobId, load]);

  function onSelectTeamMember(id: string) {
    setLabMemberId(id);
    const m = teamMembers.find((x) => x.id === id);
    if (m) setLabRate(String(m.hourly_rate));
  }

  async function handleSaveJob(e: FormEvent) {
    e.preventDefault();
    if (!jobId) return;
    setErrorMessage(null);
    const t = title.trim();
    if (t.length < 2 || !customer_id) {
      setErrorMessage("Title and customer are required.");
      return;
    }
    try {
      setIsSavingJob(true);
      const updated = await updateJob(jobId, {
        customer_id,
        title: t,
        description: description.trim() || null,
        status,
        start_date: start_date.trim() || null,
        completed_date: completed_date.trim() || null,
        notes: notes.trim() || null,
      });
      setJob(updated);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to save job.");
    } finally {
      setIsSavingJob(false);
    }
  }

  async function handleDeleteJob() {
    if (!jobId || !job) return;
    const ok = window.confirm(`Delete job “${job.title}”? Invoices referencing this job may block deletion.`);
    if (!ok) return;
    try {
      await deleteJob(jobId);
      navigate("/jobs");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to delete.");
    }
  }

  async function handleAddMaterial(e: FormEvent) {
    e.preventDefault();
    if (!jobId) return;
    const name = matName.trim();
    if (!name) return;
    try {
      setIsAddingMat(true);
      await createJobMaterial({
        job_id: jobId,
        name,
        quantity: Number(matQty) || 0,
        unit_cost: Number(matCost) || 0,
        unit_price: Number(matPrice) || 0,
      });
      setMatName("");
      setMatQty("1");
      setMatCost("0");
      setMatPrice("0");
      setMaterials(await getMaterialsForJob(jobId));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to add material.");
    } finally {
      setIsAddingMat(false);
    }
  }

  async function handleRemoveMaterial(id: string) {
    if (!window.confirm("Remove this material line?")) return;
    try {
      await deleteJobMaterial(id);
      if (jobId) setMaterials(await getMaterialsForJob(jobId));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to remove material.");
    }
  }

  async function handleAddLabor(e: FormEvent) {
    e.preventDefault();
    if (!jobId || !labMemberId) return;
    try {
      setIsAddingLab(true);
      await createJobLabor({
        job_id: jobId,
        team_member_id: labMemberId,
        description: labDesc.trim() || null,
        hours: Number(labHours) || 0,
        hourly_rate: Number(labRate) || 0,
      });
      setLabDesc("");
      setLabHours("1");
      if (jobId) setLaborRows(await getLaborForJob(jobId));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to add labor.");
    } finally {
      setIsAddingLab(false);
    }
  }

  async function handleRemoveLabor(id: string) {
    if (!window.confirm("Remove this labor line?")) return;
    try {
      await deleteJobLabor(id);
      if (jobId) setLaborRows(await getLaborForJob(jobId));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to remove labor.");
    }
  }

  async function handleCreateInvoice(e: FormEvent) {
    e.preventDefault();
    if (!jobId) return;
    try {
      setIsInvoicing(true);
      const inv = await createInvoiceFromJob(jobId, {
        tax_rate: Number(taxRate) || 0,
        discount_total: Number(discount) || 0,
        issue_date: issueDate,
        due_date: dueDate.trim() || null,
        notes: invNotes.trim() || null,
        status: invStatus,
      });
      navigate(`/invoices/${inv.id}`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to create invoice.");
    } finally {
      setIsInvoicing(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (!jobId || !job) {
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
        {errorMessage ?? "Job not found."}
      </p>
    );
  }

  const materialSell = materials.reduce((a, m) => a + m.quantity * m.unit_price, 0);
  const laborSell = laborRows.reduce((a, l) => a + l.hours * l.hourly_rate, 0);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{job.title}</h2>
            <JobStatusBadge status={job.status} />
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            <Link to="/jobs" className="font-medium text-slate-700 underline dark:text-slate-300">
              Jobs
            </Link>
            <span className="mx-1 text-slate-400">/</span>
            {job.customers?.full_name ?? "Customer"}
          </p>
        </div>
        <Button variant="danger" type="button" onClick={() => void handleDeleteJob()}>
          Delete job
        </Button>
      </header>

      {errorMessage ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage}</p>
      ) : null}

      <Card>
        <form className="space-y-4" onSubmit={handleSaveJob}>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Job details</h3>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="customer_id">
              Customer *
            </label>
            <select id="customer_id" className={fieldClassName} value={customer_id} onChange={(e) => setCustomerId(e.target.value)}>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name}
                </option>
              ))}
            </select>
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
              {jobStatuses.map((s) => (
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
          <Button type="submit" disabled={isSavingJob}>
            {isSavingJob ? "Saving…" : "Save job"}
          </Button>
        </form>
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Materials</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Sell subtotal: <span className="font-medium text-slate-900 dark:text-slate-100">{formatMoney(materialSell)}</span>
          </p>
        </div>
        <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Qty</th>
                <th className="px-3 py-2">Unit cost</th>
                <th className="px-3 py-2">Unit price</th>
                <th className="px-3 py-2">Line</th>
                <th className="px-3 py-2 text-right"> </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {materials.length === 0 ? (
                <tr>
                  <td className="px-3 py-3 text-slate-500" colSpan={6}>
                    No materials yet.
                  </td>
                </tr>
              ) : (
                materials.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2">{m.name}</td>
                    <td className="px-3 py-2">{m.quantity}</td>
                    <td className="px-3 py-2">{formatMoney(m.unit_cost)}</td>
                    <td className="px-3 py-2">{formatMoney(m.unit_price)}</td>
                    <td className="px-3 py-2">{formatMoney(m.quantity * m.unit_price)}</td>
                    <td className="px-3 py-2 text-right">
                      <Button type="button" variant="ghost" className="text-xs text-red-600 dark:text-red-400" onClick={() => void handleRemoveMaterial(m.id)}>
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <form className="grid gap-3 rounded-lg border border-dashed border-slate-200 p-3 dark:border-slate-700 sm:grid-cols-2 lg:grid-cols-6" onSubmit={handleAddMaterial}>
          <div className="sm:col-span-2">
            <label className="sr-only" htmlFor="mat_name">
              Name
            </label>
            <Input id="mat_name" placeholder="Material name" value={matName} onChange={(e) => setMatName(e.target.value)} />
          </div>
          <Input aria-label="Quantity" placeholder="Qty" value={matQty} onChange={(e) => setMatQty(e.target.value)} />
          <Input aria-label="Unit cost" placeholder="Unit cost" type="number" step="0.01" value={matCost} onChange={(e) => setMatCost(e.target.value)} />
          <Input aria-label="Unit price" placeholder="Unit price" type="number" step="0.01" value={matPrice} onChange={(e) => setMatPrice(e.target.value)} />
          <div className="flex items-end">
            <Button type="submit" variant="secondary" className="w-full" disabled={isAddingMat}>
              Add
            </Button>
          </div>
        </form>
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Labor</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Sell subtotal: <span className="font-medium text-slate-900 dark:text-slate-100">{formatMoney(laborSell)}</span>
          </p>
        </div>
        <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2">Team member</th>
                <th className="px-3 py-2">Description</th>
                <th className="px-3 py-2">Hours</th>
                <th className="px-3 py-2">Rate</th>
                <th className="px-3 py-2">Line</th>
                <th className="px-3 py-2 text-right"> </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {laborRows.length === 0 ? (
                <tr>
                  <td className="px-3 py-3 text-slate-500" colSpan={6}>
                    No labor lines yet.
                  </td>
                </tr>
              ) : (
                laborRows.map((l) => (
                  <tr key={l.id}>
                    <td className="px-3 py-2">{l.team_members?.full_name ?? "—"}</td>
                    <td className="px-3 py-2">{l.description ?? "—"}</td>
                    <td className="px-3 py-2">{l.hours}</td>
                    <td className="px-3 py-2">{formatMoney(l.hourly_rate)}</td>
                    <td className="px-3 py-2">{formatMoney(l.hours * l.hourly_rate)}</td>
                    <td className="px-3 py-2 text-right">
                      <Button type="button" variant="ghost" className="text-xs text-red-600 dark:text-red-400" onClick={() => void handleRemoveLabor(l.id)}>
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <form className="grid gap-3 rounded-lg border border-dashed border-slate-200 p-3 dark:border-slate-700 lg:grid-cols-6" onSubmit={handleAddLabor}>
          <div>
            <label className="mb-1 block text-xs text-slate-500" htmlFor="lab_member">
              Member
            </label>
            <select id="lab_member" className={fieldClassName} value={labMemberId} onChange={(e) => onSelectTeamMember(e.target.value)}>
              {teamMembers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs text-slate-500" htmlFor="lab_desc">
              Description
            </label>
            <Input id="lab_desc" value={labDesc} onChange={(e) => setLabDesc(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500" htmlFor="lab_hours">
              Hours
            </label>
            <Input id="lab_hours" type="number" step="0.01" value={labHours} onChange={(e) => setLabHours(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500" htmlFor="lab_rate">
              Hourly rate
            </label>
            <Input id="lab_rate" type="number" step="0.01" value={labRate} onChange={(e) => setLabRate(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Button type="submit" variant="secondary" className="w-full" disabled={isAddingLab || teamMembers.length === 0}>
              Add
            </Button>
          </div>
        </form>
        {teamMembers.length === 0 ? (
          <p className="text-xs text-amber-700 dark:text-amber-300">
            Add active team members under <Link to="/team">Team</Link> to log labor.
          </p>
        ) : null}
      </Card>

      <Card>
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Create invoice from job</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Snapshots current materials and labor onto a new invoice. Creating an invoice does not change job status.
        </p>
        <form className="mt-4 space-y-4" onSubmit={handleCreateInvoice}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="taxRate">
                Tax rate (decimal)
              </label>
              <Input id="taxRate" placeholder="0.0825 = 8.25%" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="discount">
                Discount total
              </label>
              <Input id="discount" type="number" step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="issueDate">
                Issue date
              </label>
              <Input id="issueDate" type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="dueDate">
                Due date
              </label>
              <Input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="invStatus">
                Invoice status
              </label>
              <select id="invStatus" className={fieldClassName} value={invStatus} onChange={(e) => setInvStatus(e.target.value as "draft" | "sent")}>
                <option value="draft">draft</option>
                <option value="sent">sent</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="invNotes">
                Invoice notes
              </label>
              <Input id="invNotes" value={invNotes} onChange={(e) => setInvNotes(e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Estimated sell total before tax/discount: <span className="font-semibold text-slate-900 dark:text-slate-100">{formatMoney(materialSell + laborSell)}</span>
          </p>
          <Button type="submit" disabled={isInvoicing}>
            {isInvoicing ? "Creating…" : "Create invoice"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
