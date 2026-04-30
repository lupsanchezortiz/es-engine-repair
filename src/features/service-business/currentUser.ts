import { supabase } from "../../lib/supabaseClient";

export async function getCurrentUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user?.id;
  if (!userId) {
    throw new Error("You must be signed in to perform this action.");
  }
  return userId;
}
