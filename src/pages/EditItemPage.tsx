import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Spinner } from "../components/ui/Spinner";
import { ItemForm } from "../features/items/components/ItemForm";
import { getItemById, updateItem } from "../features/items/itemService";
import type { Item, ItemFormValues } from "../types/item";

export function EditItemPage() {
  const navigate = useNavigate();
  const { itemId } = useParams<{ itemId: string }>();
  const [item, setItem] = useState<Item | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchItem() {
      if (!itemId) {
        setErrorMessage("Missing item ID.");
        setIsLoading(false);
        return;
      }

      try {
        const nextItem = await getItemById(itemId);
        setItem(nextItem);
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Unable to load item.");
      } finally {
        setIsLoading(false);
      }
    }

    void fetchItem();
  }, [itemId]);

  async function handleUpdate(values: ItemFormValues) {
    if (!itemId) {
      throw new Error("Missing item ID.");
    }

    await updateItem(itemId, values);
    navigate("/items");
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (errorMessage || !item) {
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
        {errorMessage ?? "Item not found."}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Edit list item</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Update any field. Leave optional fields empty to clear them.
        </p>
      </header>
      <Card>
        <ItemForm
          submitLabel="Save changes"
          initialValues={{
            title: item.title,
            description: item.description ?? "",
            status: item.status ?? "",
            category: item.category ?? "",
            priority: item.priority ?? "",
            due_date: item.due_date ?? "",
          }}
          onSubmit={handleUpdate}
        />
      </Card>
    </div>
  );
}
