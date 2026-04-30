import { supabase } from "../../lib/supabaseClient";
import type { JobLaborWithMember } from "../../types/serviceBusiness";
import { getCurrentUserId } from "./currentUser";
import { num } from "./numbers";

function parseLabor(row: Record<string, unknown>): JobLaborWithMember {
  const r = row as Record<string, unknown>;
  return {
    ...(r as unknown as JobLaborWithMember),
    hours: num(r.hours),
    hourly_rate: num(r.hourly_rate),
  };
}

export async function getLaborForJob(jobId: string): Promise<JobLaborWithMember[]> {
  const { data, error } = await supabase
    .from("job_labor")
    .select("*, team_members ( id, full_name )")
    .eq("job_id", jobId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => parseLabor(r as Record<string, unknown>));
}

export async function createJobLabor(payload: {
  job_id: string;
  team_member_id: string;
  description: string | null;
  hours: number;
  hourly_rate: number;
}) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("job_labor")
    .insert({ ...payload, user_id: userId })
    .select("*, team_members ( id, full_name )")
    .single();
  if (error) throw new Error(error.message);
  return parseLabor(data as Record<string, unknown>);
}

export async function updateJobLabor(id: string, payload: {
  team_member_id: string;
  description: string | null;
  hours: number;
  hourly_rate: number;
}) {
  const { data, error } = await supabase
    .from("job_labor")
    .update(payload)
    .eq("id", id)
    .select("*, team_members ( id, full_name )")
    .single();
  if (error) throw new Error(error.message);
  return parseLabor(data as Record<string, unknown>);
}

export async function deleteJobLabor(id: string) {
  const { error } = await supabase.from("job_labor").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
