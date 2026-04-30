import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { ZodError } from "zod";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { itemFormSchema } from "../itemSchema";
import type { ItemFormValues } from "../../../types/item";

interface ItemFormProps {
  initialValues?: ItemFormValues;
  submitLabel: string;
  onSubmit: (values: ItemFormValues) => Promise<void>;
}

const emptyValues: ItemFormValues = {
  title: "",
  description: "",
  status: "",
  category: "",
  priority: "",
  due_date: "",
};

const statusSuggestions = ["todo", "in progress", "done", "paid", "unpaid", "in stock", "active", "scheduled", "pending"];
const categorySuggestions = ["Tasks", "Bills", "Inventory", "Clients", "Assets"];
const prioritySuggestions = ["low", "medium", "high"];

export function ItemForm({ initialValues, submitLabel, onSubmit }: ItemFormProps) {
  const defaultValues = useMemo<ItemFormValues>(() => initialValues ?? emptyValues, [initialValues]);
  const [values, setValues] = useState<ItemFormValues>(defaultValues);
  const [errors, setErrors] = useState<Partial<Record<keyof ItemFormValues, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update<K extends keyof ItemFormValues>(key: K, value: ItemFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setErrors({});

    try {
      const validated = itemFormSchema.parse(values);
      setIsSubmitting(true);
      await onSubmit(validated);
    } catch (error) {
      if (error instanceof ZodError) {
        const fieldErrors: Partial<Record<keyof ItemFormValues, string>> = {};
        error.issues.forEach((issue) => {
          const fieldName = issue.path[0] as keyof ItemFormValues | undefined;
          if (fieldName) {
            fieldErrors[fieldName] = issue.message;
          }
        });
        setErrors(fieldErrors);
      } else if (error instanceof Error) {
        setFormError(error.message);
      } else {
        setFormError("Unable to submit form.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Title
        </label>
        <Input
          id="title"
          value={values.title}
          onChange={(event) => update("title", event.target.value)}
          placeholder="Example: Launch checklist"
        />
        {errors.title ? <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.title}</p> : null}
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Description
        </label>
        <textarea
          id="description"
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
          placeholder="Optional details"
          rows={3}
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-500 dark:focus:ring-slate-700"
        />
        {errors.description ? <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.description}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="status" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Status
          </label>
          <Input
            id="status"
            list="status-options"
            value={values.status}
            onChange={(event) => update("status", event.target.value)}
            placeholder="Optional"
          />
          <datalist id="status-options">
            {statusSuggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          {errors.status ? <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.status}</p> : null}
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Category
          </label>
          <Input
            id="category"
            list="category-options"
            value={values.category}
            onChange={(event) => update("category", event.target.value)}
            placeholder="Optional"
          />
          <datalist id="category-options">
            {categorySuggestions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          {errors.category ? <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.category}</p> : null}
        </div>

        <div>
          <label htmlFor="priority" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Priority
          </label>
          <Input
            id="priority"
            list="priority-options"
            value={values.priority}
            onChange={(event) => update("priority", event.target.value)}
            placeholder="Optional"
          />
          <datalist id="priority-options">
            {prioritySuggestions.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
          {errors.priority ? <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.priority}</p> : null}
        </div>

        <div>
          <label htmlFor="due_date" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Due date
          </label>
          <Input
            id="due_date"
            type="date"
            value={values.due_date}
            onChange={(event) => update("due_date", event.target.value)}
          />
          {errors.due_date ? <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.due_date}</p> : null}
        </div>
      </div>

      {formError ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {formError}
        </p>
      ) : null}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
