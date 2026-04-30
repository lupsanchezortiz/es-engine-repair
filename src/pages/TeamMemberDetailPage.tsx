import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { deleteTeamMember, getTeamMemberById, updateTeamMember } from "../features/service-business/teamMemberService";
import type { TeamMember } from "../types/serviceBusiness";

export function TeamMemberDetailPage() {
  const { memberId } = useParams<{ memberId: string }>();
  const navigate = useNavigate();
  const [member, setMember] = useState<TeamMember | null>(null);
  const [full_name, setFullName] = useState("");
  const [role, setRole] = useState("");
  const [hourly_rate, setHourlyRate] = useState("0");
  const [is_active, setIsActive] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void (async () => {
      if (!memberId) {
        setErrorMessage("Missing member id.");
        setIsLoading(false);
        return;
      }
      try {
        const row = await getTeamMemberById(memberId);
        setMember(row);
        setFullName(row.full_name);
        setRole(row.role ?? "");
        setHourlyRate(String(row.hourly_rate));
        setIsActive(row.is_active);
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : "Unable to load member.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [memberId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!memberId) return;
    setErrorMessage(null);
    const name = full_name.trim();
    if (name.length < 2) {
      setErrorMessage("Name must be at least 2 characters.");
      return;
    }
    try {
      setIsSubmitting(true);
      await updateTeamMember(memberId, {
        full_name: name,
        role: role.trim() || null,
        hourly_rate: Number(hourly_rate) || 0,
        is_active,
      });
      navigate("/team");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to save.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!memberId || !member) return;
    const ok = window.confirm(`Delete “${member.full_name}”? Labor rows referencing this member may block deletion.`);
    if (!ok) return;
    try {
      await deleteTeamMember(memberId);
      navigate("/team");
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

  if (!memberId || !member) {
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
        {errorMessage ?? "Member not found."}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Edit team member</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          <Link to="/team" className="font-medium text-slate-700 underline dark:text-slate-300">
            Team
          </Link>
          <span className="mx-1 text-slate-400">/</span>
          {member.full_name}
        </p>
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
            <Input id="role" value={role} onChange={(e) => setRole(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400" htmlFor="hourly_rate">
              Hourly rate
            </label>
            <Input id="hourly_rate" type="number" step="0.01" min="0" value={hourly_rate} onChange={(e) => setHourlyRate(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input type="checkbox" className="rounded border-slate-300 dark:border-slate-600" checked={is_active} onChange={(e) => setIsActive(e.target.checked)} />
            Active
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save changes"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/team")}>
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
