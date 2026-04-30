import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Spinner } from "../components/ui/Spinner";
import { getTeamMembers } from "../features/service-business/teamMemberService";
import type { TeamMember } from "../types/serviceBusiness";
import { formatMoney } from "../utils/money";

export function TeamListPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        setErrorMessage(null);
        const rows = await getTeamMembers();
        setMembers(rows);
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : "Unable to load team.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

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
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Team members</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">People who perform work — used on labor lines and invoice snapshots.</p>
        </div>
        <Button onClick={() => navigate("/team/new")}>Add member</Button>
      </header>

      {errorMessage ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage}</p>
      ) : null}

      {members.length === 0 ? (
        <EmptyState
          title="No team members yet"
          description="Add technicians, crew, or staff with default hourly rates for labor entries."
          actionLabel="Add member"
          onAction={() => navigate("/team/new")}
        />
      ) : (
        <div className="overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Hourly rate</th>
                <th className="px-4 py-3 font-semibold">Active</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{m.full_name}</td>
                  <td className="px-4 py-3">{m.role ?? "—"}</td>
                  <td className="px-4 py-3">{formatMoney(m.hourly_rate)}</td>
                  <td className="px-4 py-3">{m.is_active ? "Yes" : "No"}</td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/team/${m.id}`}>
                      <Button variant="secondary" className="px-3 py-1 text-xs">
                        Edit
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
