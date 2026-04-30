import type { FormEvent } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { createTeamMember } from "../features/service-business/teamMemberService";

export function TeamNewPage() {
  const navigate = useNavigate();
  const [full_name, setFullName] = useState("");
  const [role, setRole] = useState("");
  const [hourly_rate, setHourlyRate] = useState("0");
  const [is_active, setIsActive] = useState(true);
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
      const row = await createTeamMember({
        full_name: name,
        role: role.trim() || null,
        hourly_rate: Number(hourly_rate) || 0,
        is_active,
      });
      navigate(`/team/${row.id}`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to create member.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">New team member</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Add someone who can be assigned to job labor.</p>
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
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="role">
              Role
            </label>
            <Input id="role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Lead technician" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="hourly_rate">
              Default hourly rate
            </label>
            <Input id="hourly_rate" type="number" step="0.01" min="0" value={hourly_rate} onChange={(e) => setHourlyRate(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input type="checkbox" className="rounded border-slate-300 dark:border-slate-600" checked={is_active} onChange={(e) => setIsActive(e.target.checked)} />
            Active
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Create member"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/team")}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
