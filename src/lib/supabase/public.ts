import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "@/lib/env";

/**
 * Anonymous, cookie-free client for public reads. Row Level Security decides what it can see
 * (published rows only; alumni limited to approved rows and public columns).
 */
export function publicClient() {
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
