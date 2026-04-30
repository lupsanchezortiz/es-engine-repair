import { Card } from "../components/ui/Card";
import { useAuth } from "../features/auth/useAuth";
import { useTheme } from "../features/theme/useTheme";
import type { Theme } from "../features/theme/ThemeContext";
import { cn } from "../utils/cn";

const themeOptions: { value: Theme; label: string; hint: string }[] = [
  { value: "light", label: "Light", hint: "Always use light mode" },
  { value: "dark", label: "Dark", hint: "Always use dark mode" },
  { value: "system", label: "System", hint: "Follow your device setting" },
];

export function ProfilePage() {
  const { user } = useAuth();
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Profile Settings</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          This page is intentionally simple so buyers can extend it to their own user profile model.
        </p>
      </header>

      <Card className="space-y-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Account Email</p>
          <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{user?.email ?? "Not available"}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">User ID</p>
          <p className="mt-1 break-all text-sm text-slate-700 dark:text-slate-300">{user?.id ?? "Not available"}</p>
        </div>
      </Card>

      <Card className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Appearance</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Choose your preferred color theme. System follows your device setting.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Theme preference"
          className="grid grid-cols-3 gap-2 rounded-md border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950"
        >
          {themeOptions.map((option) => {
            const isActive = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => setTheme(option.value)}
                className={cn(
                  "rounded px-3 py-2 text-sm font-medium transition",
                  isActive
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Currently showing <span className="font-medium text-slate-700 dark:text-slate-200">{resolvedTheme}</span> mode.
        </p>
      </Card>
    </div>
  );
}
