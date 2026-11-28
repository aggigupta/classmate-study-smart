// A Supabase client for the BROWSER (phone).
// We use it to upload photos straight from the phone to Supabase storage.
// PROTOTYPE: no login, so it uses the public "publishable" key only.

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export function createClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );
}
