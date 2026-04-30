import { NavLink, Outlet } from "react-router-dom";
import { appConfig } from "../config/app";
import { useAuth } from "../features/auth/useAuth";
import { Button } from "../components/ui/Button";
import { cn } from "../utils/cn";

const navItems = [
  { to: "/dashboard", label: "Dashboard", end: true },
  { to: "/customers", label: "Customers" },
  { to: "/jobs", label: "Jobs" },
  { to: "/team", label: "Team" },
  { to: "/invoices", label: "Invoices" },
  { to: "/expenses", label: "Expenses" },
  { to: "/reports", label: "Reports" },
  { to: "/settings/profile", label: "Profile" },
];

export function AppShell() {
  const { signOut } = useAuth();

  return (
    <div className="h-screen overflow-hidden bg-slate-100 dark:bg-slate-950">
      <div className="mx-auto flex h-full max-w-7xl flex-col gap-6 overflow-hidden p-4 md:flex-row md:p-6">
        <aside className="flex shrink-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm print:hidden md:h-full md:min-h-0 md:w-[230px] md:overflow-y-auto md:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Operations Workspace
            </p>
            <h1 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">{appConfig.name}</h1>
          </div>
          <nav className="flex gap-2 md:flex-col">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition",
                    isActive
                      ? "bg-slate-900 text-white hover:bg-slate-800 hover:text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 dark:hover:text-slate-900"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-8 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Button variant="secondary" className="w-full" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </aside>

        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm print:rounded-none print:border-0 print:shadow-none dark:border-slate-800 dark:bg-slate-900">
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 md:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
