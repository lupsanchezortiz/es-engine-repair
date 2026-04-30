import { supabase } from "../../lib/supabaseClient";
import type { Payment } from "../../types/serviceBusiness";
import { getCurrentUserId } from "./currentUser";
import { num } from "./numbers";

function parsePayment(row: Record<string, unknown>): Payment {
  const r = row as Record<string, unknown>;
  return {
    ...(r as unknown as Payment),
    amount: num(r.amount),
  };
}

export async function getPaymentsForInvoice(invoiceId: string) {
  const { data, error } = await supabase.from("payments").select("*").eq("invoice_id", invoiceId).order("payment_date", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => parsePayment(r as Record<string, unknown>));
}

export async function createPayment(payload: {
  invoice_id: string;
  amount: number;
  payment_date: string;
  payment_method: string | null;
  notes: string | null;
}) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase.from("payments").insert({ ...payload, user_id: userId }).select("*").single();
  if (error) throw new Error(error.message);
  return parsePayment(data as Record<string, unknown>);
}

export async function deletePayment(id: string) {
  const { error } = await supabase.from("payments").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function sumPaymentsForInvoice(invoiceId: string): Promise<number> {
  const rows = await getPaymentsForInvoice(invoiceId);
  return rows.reduce((acc, p) => acc + p.amount, 0);
}
