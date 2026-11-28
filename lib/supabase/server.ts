// createClient() gives us a Supabase "client": the object we use to talk to Supabase
// (login, database, storage) from the SERVER side of our app.
// It reads and writes the login cookie, so Supabase knows who the user is.

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function getSupabaseSettings() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase settings are missing. Copy .env.example to .env.local and fill in the Supabase values.",
    );
  }
  return { url, key };
}

export async function createClient() {
  // Reading cookies first tells Next.js: "this page depends on who is visiting,
  // so build it fresh for every visit".
  const cookieStore = await cookies();
  const { url, key } = getSupabaseSettings();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Pages are not allowed to change cookies. That is OK:
          // proxy.ts refreshes the login cookie before every page loads.
        }
      },
    },
  });
}
