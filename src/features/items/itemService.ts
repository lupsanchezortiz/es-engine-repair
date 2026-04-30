import { supabase } from "../../lib/supabaseClient";
import type { Item, ItemFormValues } from "../../types/item";

const tableName = "items";

function toPayload(values: ItemFormValues) {
  return {
    title: values.title,
    description: values.description || null,
    status: values.status || null,
    category: values.category || null,
    priority: values.priority || null,
    due_date: values.due_date || null,
  };
}

// New rows need user_id to satisfy the RLS insert policy
// (with check (auth.uid() = user_id)). See examples/sample-schema.sql.
async function getCurrentUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user?.id;
  if (!userId) {
    throw new Error("You must be signed in to perform this action.");
  }
  return userId;
}

export async function getItems() {
  const { data, error } = await supabase.from(tableName).select("*").order("created_at", { ascending: false });
  if (error) {
    throw new Error(error.message);
  }

  return data as Item[];
}

export async function getItemById(itemId: string) {
  const { data, error } = await supabase.from(tableName).select("*").eq("id", itemId).single();
  if (error) {
    throw new Error(error.message);
  }

  return data as Item;
}

export async function createItem(values: ItemFormValues) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(tableName)
    .insert({ ...toPayload(values), user_id: userId })
    .select("*")
    .single();
  if (error) {
    throw new Error(error.message);
  }

  return data as Item;
}

export async function updateItem(itemId: string, values: ItemFormValues) {
  const { data, error } = await supabase.from(tableName).update(toPayload(values)).eq("id", itemId).select("*").single();
  if (error) {
    throw new Error(error.message);
  }

  return data as Item;
}

export async function deleteItem(itemId: string) {
  const { error } = await supabase.from(tableName).delete().eq("id", itemId);
  if (error) {
    throw new Error(error.message);
  }
}
