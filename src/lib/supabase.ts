import { createClient } from "@supabase/supabase-js";

// Server only: the key opens the whole database.

/** The site's database, or null in development before the keys are set. */
export function database() {
  // Either name will do for each.
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key)
    return createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  if (process.env.NODE_ENV === "development") return null;
  throw new Error(
    `Not set: ${[!url && "SUPABASE_URL", !key && "SUPABASE_SERVICE_ROLE_KEY"].filter(Boolean).join(" and ")}`,
  );
}
