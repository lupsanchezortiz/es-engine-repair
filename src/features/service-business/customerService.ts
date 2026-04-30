import { supabase } from "../../lib/supabaseClient";
import type { Customer } from "../../types/serviceBusiness";
import { getCurrentUserId } from "./currentUser";

function parseCustomer(row: Record<string, unknown>): Customer {
  return row as unknown as Customer;
}

export async function getCustomers() {
  const { data, error } = await supabase.from("customers").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => parseCustomer(r as Record<string, unknown>));
}

export async function getCustomerById(id: string) {
  const { data, error } = await supabase.from("customers").select("*").eq("id", id).single();
  if (error) throw new Error(error.message);
  return parseCustomer(data as Record<string, unknown>);
}

export async function createCustomer(payload: {
  full_name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
}) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("customers")
    .insert({ ...payload, user_id: userId })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return parseCustomer(data as Record<string, unknown>);
}

export async function updateCustomer(id: string, payload: {
  full_name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
}) {
  const { data, error } = await supabase.from("customers").update(payload).eq("id", id).select("*").single();
  if (error) throw new Error(error.message);
  return parseCustomer(data as Record<string, unknown>);
}

export async function deleteCustomer(id: string) {
  const { error } = await supabase.from("customers").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
