import { useNavigate } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { ItemForm } from "../features/items/components/ItemForm";
import { createItem } from "../features/items/itemService";
import type { ItemFormValues } from "../types/item";

export function NewItemPage() {
  const navigate = useNavigate();

  async function handleCreate(values: ItemFormValues) {
    await createItem(values);
    navigate("/items");
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">New list item</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Add a row to your list. Status, category, priority, and due date are optional.
        </p>
      </header>
      <Card>
        <ItemForm submitLabel="Create list item" onSubmit={handleCreate} />
      </Card>
    </div>
  );
}
