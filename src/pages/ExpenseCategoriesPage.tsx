import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { fieldClassName } from "../components/formStyles";
import {
  createExpenseCategory,
  deleteExpenseCategory,
  listExpenseCategories,
  updateExpenseCategory,
} from "../features/service-business/expenseCategoryService";
import type { ExpenseCategory } from "../types/serviceBusiness";

export function ExpenseCategoriesPage() {
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editDefault, setEditDefault] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newDefault, setNewDefault] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function refresh() {
    const rows = await listExpenseCategories();
    setCategories(rows);
  }

  useEffect(() => {
    void (async () => {
      try {
        await refresh();
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : "Unable to load categories.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  function startEdit(c: ExpenseCategory) {
    setEditingId(c.id);
    setEditName(c.name);
    setEditDescription(c.description ?? "");
    setEditDefault(c.is_default);
    setErrorMessage(null);
  }

  function cancelEdit() {
    setEditingId(null);
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (name.length < 2) {
      setErrorMessage("Name must be at least 2 characters.");
      return;
    }
    try {
      setErrorMessage(null);
      await createExpenseCategory({
        name,
        description: newDescription.trim() || null,
        is_default: newDefault,
      });
      setNewName("");
      setNewDescription("");
      setNewDefault(false);
      await refresh();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to add category.");
    }
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingId) return;
    const name = editName.trim();
    if (name.length < 2) {
      setErrorMessage("Name must be at least 2 characters.");
      return;
    }
    try {
      setErrorMessage(null);
      await updateExpenseCategory(editingId, {
        name,
        description: editDescription.trim() || null,
        is_default: editDefault,
      });
      setEditingId(null);
      await refresh();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to save.");
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete category “${name}”? Expenses using it become uncategorized.`)) return;
    try {
      await deleteExpenseCategory(id);
      if (editingId === id) setEditingId(null);
      await refresh();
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

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Expense categories</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Names must be unique per account. Deleting a category leaves linked expenses uncategorized.
        </p>
      </header>

      {errorMessage ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errorMessage}</p>
      ) : null}

      <Card>
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Add category</h3>
        <form className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end" onSubmit={handleAdd}>
          <div className="min-w-[160px] flex-1">
            <label className="mb-1 block text-xs text-slate-500" htmlFor="newName">
              Name *
            </label>
            <Input id="newName" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Fuel" />
          </div>
          <div className="min-w-[200px] flex-[2]">
            <label className="mb-1 block text-xs text-slate-500" htmlFor="newDesc">
              Description
            </label>
            <Input id="newDesc" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={newDefault} onChange={(e) => setNewDefault(e.target.checked)} />
            Mark as default template
          </label>
          <Button type="submit">Add</Button>
        </form>
      </Card>

      {editingId ? (
        <Card>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Edit category</h3>
          <form className="mt-4 space-y-3" onSubmit={handleSaveEdit}>
            <div>
              <label className="mb-1 block text-xs text-slate-500" htmlFor="editName">
                Name *
              </label>
              <Input id="editName" value={editName} onChange={(e) => setEditName(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-500" htmlFor="editDesc">
                Description
              </label>
              <textarea id="editDesc" rows={2} className={fieldClassName} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={editDefault} onChange={(e) => setEditDefault(e.target.checked)} />
              Default template
            </label>
            <div className="flex gap-2">
              <Button type="submit">Save</Button>
              <Button type="button" variant="secondary" onClick={cancelEdit}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <div className="overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Description</th>
              <th className="px-4 py-3 font-semibold">Default</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {categories.length === 0 ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={4}>
                  No categories yet. Add one above or run the demo seed SQL for default categories.
                </td>
              </tr>
            ) : (
              categories.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{c.description ?? "—"}</td>
                  <td className="px-4 py-3">{c.is_default ? "Yes" : "No"}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <Button variant="secondary" className="px-3 py-1 text-xs" type="button" onClick={() => startEdit(c)}>
                        Edit
                      </Button>
                      <Button variant="danger" className="px-3 py-1 text-xs" type="button" onClick={() => void handleDelete(c.id, c.name)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
