import { supabase } from "../../lib/supabaseClient";
import type { Expense, ExpenseWithCategory } from "../../types/serviceBusiness";
import { getCurrentUserId } from "./currentUser";
import { num } from "./numbers";

function parseExpense(row: Record<string, unknown>): Expense {
  const r = row as Record<string, unknown>;
  return {
    ...(r as unknown as Expense),
    amount: num(r.amount),
  };
}

export async function listExpenses(filters?: { startDate?: string; endDate?: string }): Promise<ExpenseWithCategory[]> {
  let q = supabase.from("expenses").select("*, expense_categories ( id, name )").order("expense_date", { ascending: false });
  if (filters?.startDate) {
    q = q.gte("expense_date", filters.startDate);
  }
  if (filters?.endDate) {
    q = q.lte("expense_date", filters.endDate);
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data ?? []).map((raw) => {
    const row = raw as Record<string, unknown>;
    return {
      ...parseExpense(row),
      expense_categories: (row.expense_categories ?? null) as ExpenseWithCategory["expense_categories"],
    };
  });
}

export async function getExpense(id: string): Promise<ExpenseWithCategory> {
  const { data, error } = await supabase.from("expenses").select("*, expense_categories ( id, name )").eq("id", id).single();
  if (error) throw new Error(error.message);
  const row = data as Record<string, unknown>;
  return {
    ...parseExpense(row),
    expense_categories: (row.expense_categories ?? null) as ExpenseWithCategory["expense_categories"],
  };
}

export async function createExpense(payload: {
  expense_category_id: string | null;
  expense_date: string;
  vendor: string | null;
  description: string;
  amount: number;
  payment_method: string | null;
  receipt_url: string | null;
  notes: string | null;
}): Promise<Expense> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase.from("expenses").insert({ ...payload, user_id: userId }).select("*").single();
  if (error) throw new Error(error.message);
  return parseExpense(data as Record<string, unknown>);
}

export async function updateExpense(
  id: string,
  payload: {
    expense_category_id: string | null;
    expense_date: string;
    vendor: string | null;
    description: string;
    amount: number;
    payment_method: string | null;
    receipt_url: string | null;
    notes: string | null;
  },
): Promise<Expense> {
  const { data, error } = await supabase.from("expenses").update(payload).eq("id", id).select("*").single();
  if (error) throw new Error(error.message);
  return parseExpense(data as Record<string, unknown>);
}

export async function deleteExpense(id: string): Promise<void> {
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function sumExpensesInRange(startDate: string, endDate: string): Promise<number> {
  const { data, error } = await supabase.from("expenses").select("amount").gte("expense_date", startDate).lte("expense_date", endDate);
  if (error) throw new Error(error.message);
  return (data ?? []).reduce((acc, row) => acc + num((row as { amount: unknown }).amount), 0);
}
