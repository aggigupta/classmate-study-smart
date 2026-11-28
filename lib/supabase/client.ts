// A Supabase client for the BROWSER (phone).
// We use it to upload photos straight from the phone to Supabase storage.
// The login cookie goes with it, so the storage security rules know who you are.

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
