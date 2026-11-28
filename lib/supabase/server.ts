// createClient() gives us a Supabase "client": the object we use to talk to Supabase
// (database and photo storage) from the SERVER side of our app.
//
// PROTOTYPE: there is no login. We use the public "publishable" key, and the database
// rules (supabase/migrations/0004_prototype_open_access.sql) let every demo visitor
// use the notebooks, pages and photos.

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { connection } from "next/server";

export async function createClient() {
  // connection() tells Next.js: "load fresh data on every visit" (don't save an old copy).
  await connection();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase settings are missing. Copy .env.example to .env.local and fill in the Supabase values.",
    );
  }
  // persistSession: false = no login to remember.
  return createSupabaseClient(url, key, { auth: { persistSession: false } });
}
