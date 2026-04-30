import { supabase } from "../../lib/supabaseClient";
import type { TeamMember } from "../../types/serviceBusiness";
import { getCurrentUserId } from "./currentUser";
import { num } from "./numbers";

function parseTeamMember(row: Record<string, unknown>): TeamMember {
  const r = row as Record<string, unknown>;
  return {
    ...(r as unknown as TeamMember),
    hourly_rate: num(r.hourly_rate),
  };
}

export async function getTeamMembers() {
  const { data, error } = await supabase.from("team_members").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => parseTeamMember(r as Record<string, unknown>));
}

export async function getTeamMemberById(id: string) {
  const { data, error } = await supabase.from("team_members").select("*").eq("id", id).single();
  if (error) throw new Error(error.message);
  return parseTeamMember(data as Record<string, unknown>);
}

export async function createTeamMember(payload: {
  full_name: string;
  role: string | null;
  hourly_rate: number;
  is_active: boolean;
}) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("team_members")
    .insert({ ...payload, user_id: userId })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return parseTeamMember(data as Record<string, unknown>);
}

export async function updateTeamMember(id: string, payload: {
  full_name: string;
  role: string | null;
  hourly_rate: number;
  is_active: boolean;
}) {
  const { data, error } = await supabase.from("team_members").update(payload).eq("id", id).select("*").single();
  if (error) throw new Error(error.message);
  return parseTeamMember(data as Record<string, unknown>);
}

export async function deleteTeamMember(id: string) {
  const { error } = await supabase.from("team_members").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
