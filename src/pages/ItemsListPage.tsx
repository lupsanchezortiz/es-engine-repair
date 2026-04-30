import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { Spinner } from "../components/ui/Spinner";
import { deleteItem, getItems } from "../features/items/itemService";
import type { Item } from "../types/item";
import { cn } from "../utils/cn";

type ListView = "table" | "cards";

const VIEW_STORAGE_KEY = "starter-kit:lists-view";

function readStoredView(): ListView {
  if (typeof window === "undefined") {
    return "table";
  }
  const stored = window.localStorage.getItem(VIEW_STORAGE_KEY);
  return stored === "cards" ? "cards" : "table";
}

function formatDate(value: string | null) {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function formatTimestamp(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

interface PillProps {
  value: string | null;
}

function Pill({ value }: PillProps) {
  if (!value) {
    return <span className="text-slate-400 dark:text-slate-500">—</span>;
  }
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
      {value}
    </span>
  );
}

export function ItemsListPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [view, setView] = useState<ListView>(readStoredView);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(VIEW_STORAGE_KEY, view);
    }
  }, [view]);

  async function fetchItems() {
    try {
      setErrorMessage(null);
      const nextItems = await getItems();
      setItems(nextItems);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load list items.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void fetchItems();
  }, []);

  async function handleDelete(itemId: string) {
    const shouldDelete = window.confirm("Delete this list item?");
    if (!shouldDelete) {
      return;
    }

    try {
      setDeletingId(itemId);
      await deleteItem(itemId);
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to delete list item.");
    } finally {
      setDeletingId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-4">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Lists</h2>
        <div className="flex flex-1 justify-center py-16">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <header className="sticky top-0 z-10 -mx-4 flex shrink-0 flex-col gap-3 border-b border-slate-100 bg-white px-4 pb-4 pt-0 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-start sm:justify-between md:-mx-8 md:px-8">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Lists</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage tasks, bills, inventory, clients, or any list-shaped data.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Toggle list view"
            className="hidden md:inline-flex rounded-md border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => setView("table")}
              className={cn(
                "rounded px-3 py-1 text-xs font-medium transition",
                view === "table"
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
              )}
            >
              Table
            </button>
            <button
              type="button"
              onClick={() => setView("cards")}
              className={cn(
                "rounded px-3 py-1 text-xs font-medium transition",
                view === "cards"
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
              )}
            >
              Cards
            </button>
          </div>
          <Button onClick={() => navigate("/items/new")}>Add list item</Button>
        </div>
      </header>

      {errorMessage ? (
        <p className="shrink-0 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {errorMessage}
        </p>
      ) : null}

      <div className="min-h-0 min-w-0 flex-1">
        {items.length === 0 ? (
          <EmptyState
            title="No list items yet"
            description="Create your first list item to start tracking tasks, bills, inventory, clients, or anything else."
            actionLabel="Create list item"
            onAction={() => navigate("/items/new")}
          />
        ) : (
          <>
            {/* Mobile: always cards. Desktop: respects toggle. */}
            <div className="md:hidden">
              <CardList items={items} deletingId={deletingId} onDelete={handleDelete} />
            </div>
            <div className="hidden md:block md:h-full md:min-h-0">
              {view === "table" ? (
                <TableView items={items} deletingId={deletingId} onDelete={handleDelete} />
              ) : (
                <CardList items={items} deletingId={deletingId} onDelete={handleDelete} />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface ListViewProps {
  items: Item[];
  deletingId: string | null;
  onDelete: (itemId: string) => void;
}

function TableView({ items, deletingId, onDelete }: ListViewProps) {
  return (
    <div className="max-h-[min(70vh,calc(100dvh-14rem))] overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm md:max-h-none md:h-full md:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">Title</th>
            <th scope="col" className="px-4 py-3 font-semibold">Status</th>
            <th scope="col" className="px-4 py-3 font-semibold">Category</th>
            <th scope="col" className="px-4 py-3 font-semibold">Priority</th>
            <th scope="col" className="px-4 py-3 font-semibold">Due</th>
            <th scope="col" className="px-4 py-3 font-semibold">Updated</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{item.title}</td>
              <td className="px-4 py-3"><Pill value={item.status} /></td>
              <td className="px-4 py-3"><Pill value={item.category} /></td>
              <td className="px-4 py-3"><Pill value={item.priority} /></td>
              <td className="px-4 py-3 whitespace-nowrap">
                {item.due_date ? formatDate(item.due_date) : <span className="text-slate-400 dark:text-slate-500">—</span>}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-slate-500 dark:text-slate-400">{formatTimestamp(item.updated_at)}</td>
              <td className="px-4 py-3 text-right">
                <div className="inline-flex gap-2">
                  <Link to={`/items/${item.id}/edit`}>
                    <Button variant="secondary" className="px-3 py-1 text-xs">Edit</Button>
                  </Link>
                  <Button
                    variant="danger"
                    className="px-3 py-1 text-xs"
                    onClick={() => onDelete(item.id)}
                    disabled={deletingId === item.id}
                  >
                    {deletingId === item.id ? "Deleting..." : "Delete"}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CardList({ items, deletingId, onDelete }: ListViewProps) {
  return (
    <div className="grid gap-4">
      {items.map((item) => (
        <Card key={item.id} className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{item.title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">{item.description || "No description provided."}</p>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {item.status ? <Pill value={item.status} /> : null}
              {item.category ? <Pill value={item.category} /> : null}
              {item.priority ? <Pill value={item.priority} /> : null}
              {item.due_date ? (
                <span className="text-slate-500 dark:text-slate-400">Due {formatDate(item.due_date)}</span>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={`/items/${item.id}/edit`}>
              <Button variant="secondary">Edit</Button>
            </Link>
            <Button variant="danger" onClick={() => onDelete(item.id)} disabled={deletingId === item.id}>
              {deletingId === item.id ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
