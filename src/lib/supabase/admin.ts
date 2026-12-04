import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client — RLS-ийг алгасна. ЗӨВХӨН server код (API route) дотор ашиглана.
 * Client component-д хэзээ ч import хийхгүй (`server-only` хамгаална).
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase env тохируулаагүй байна (.env.local)");
  return createClient(url, key, { auth: { persistSession: false } });
}

export const isSupabaseConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
