import { supabase } from "../../lib/supabaseClient";
import type { JobStatus, JobWithCustomer } from "../../types/serviceBusiness";
import { getCurrentUserId } from "./currentUser";

export async function getJobsWithCustomers(): Promise<JobWithCustomer[]> {
  const { data, error } = await supabase
    .from("jobs")
    .select("*, customers ( id, full_name )")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as JobWithCustomer[];
}

export async function getJobById(jobId: string): Promise<JobWithCustomer> {
  const { data, error } = await supabase.from("jobs").select("*, customers ( * )").eq("id", jobId).single();
  if (error) throw new Error(error.message);
  return data as JobWithCustomer;
}

export async function createJob(payload: {
  customer_id: string;
  title: string;
  description: string | null;
  status: JobStatus;
  start_date: string | null;
  completed_date: string | null;
  notes: string | null;
}) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("jobs")
    .insert({ ...payload, user_id: userId })
    .select("*, customers ( id, full_name )")
    .single();
  if (error) throw new Error(error.message);
  return data as JobWithCustomer;
}

export async function updateJob(jobId: string, payload: {
  customer_id: string;
  title: string;
  description: string | null;
  status: JobStatus;
  start_date: string | null;
  completed_date: string | null;
  notes: string | null;
}) {
  const { data, error } = await supabase
    .from("jobs")
    .update(payload)
    .eq("id", jobId)
    .select("*, customers ( id, full_name )")
    .single();
  if (error) throw new Error(error.message);
  return data as JobWithCustomer;
}

export async function deleteJob(jobId: string) {
  const { error } = await supabase.from("jobs").delete().eq("id", jobId);
  if (error) throw new Error(error.message);
}

/** Recent jobs for dashboard */
export async function getRecentJobs(limit = 5): Promise<JobWithCustomer[]> {
  const { data, error } = await supabase
    .from("jobs")
    .select("*, customers ( id, full_name )")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as JobWithCustomer[];
}

export async function countActiveJobs(): Promise<number> {
  const { count, error } = await supabase
    .from("jobs")
    .select("*", { count: "exact", head: true })
    .in("status", ["pending", "in_progress"]);
  if (error) throw new Error(error.message);
  return count ?? 0;
}
