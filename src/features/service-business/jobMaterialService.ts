import { supabase } from "../../lib/supabaseClient";
import type { JobMaterial } from "../../types/serviceBusiness";
import { getCurrentUserId } from "./currentUser";
import { num } from "./numbers";

function parseMaterial(row: Record<string, unknown>): JobMaterial {
  const r = row as Record<string, unknown>;
  return {
    ...(r as unknown as JobMaterial),
    quantity: num(r.quantity, 1),
    unit_cost: num(r.unit_cost),
    unit_price: num(r.unit_price),
  };
}

export async function getMaterialsForJob(jobId: string) {
  const { data, error } = await supabase.from("job_materials").select("*").eq("job_id", jobId).order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => parseMaterial(r as Record<string, unknown>));
}

export async function createJobMaterial(payload: {
  job_id: string;
  name: string;
  quantity: number;
  unit_cost: number;
  unit_price: number;
}) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("job_materials")
    .insert({ ...payload, user_id: userId })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return parseMaterial(data as Record<string, unknown>);
}

export async function updateJobMaterial(id: string, payload: {
  name: string;
  quantity: number;
  unit_cost: number;
  unit_price: number;
}) {
  const { data, error } = await supabase.from("job_materials").update(payload).eq("id", id).select("*").single();
  if (error) throw new Error(error.message);
  return parseMaterial(data as Record<string, unknown>);
}

export async function deleteJobMaterial(id: string) {
  const { error } = await supabase.from("job_materials").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
