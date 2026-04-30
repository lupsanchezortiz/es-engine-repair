import { supabase } from "../../lib/supabaseClient";
import type { ExpenseCategory } from "../../types/serviceBusiness";
import { getCurrentUserId } from "./currentUser";

export async function listExpenseCategories(): Promise<ExpenseCategory[]> {
  const { data, error } = await supabase.from("expense_categories").select("*").order("name", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as ExpenseCategory[];
}

export async function createExpenseCategory(payload: {
  name: string;
  description: string | null;
  is_default?: boolean;
}): Promise<ExpenseCategory> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("expense_categories")
    .insert({
      user_id: userId,
      name: payload.name.trim(),
      description: payload.description?.trim() || null,
      is_default: payload.is_default ?? false,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as ExpenseCategory;
}

export async function updateExpenseCategory(
  id: string,
  payload: { name: string; description: string | null; is_default?: boolean },
): Promise<ExpenseCategory> {
  const { data, error } = await supabase
    .from("expense_categories")
    .update({
      name: payload.name.trim(),
      description: payload.description?.trim() || null,
      ...(payload.is_default !== undefined ? { is_default: payload.is_default } : {}),
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as ExpenseCategory;
}

export async function deleteExpenseCategory(id: string): Promise<void> {
  const { error } = await supabase.from("expense_categories").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
