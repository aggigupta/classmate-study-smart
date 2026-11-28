// Small helpers to find out WHO is using the app.
// PROTOTYPE: there is no login screen. proxy.ts logs every visitor in as the demo student.

import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string };

// Returns the logged-in user, or null if nobody is logged in.
export async function getUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  // getClaims() checks that the login cookie is real (not faked).
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) return null;
  return { id: claims.sub, email: String(claims.email ?? "") };
}

// Use this at the top of an app page. proxy.ts has already logged the visitor in
// as the demo student, so this only fails if the demo account is not set up.
export async function requireUser(): Promise<CurrentUser> {
  const user = await getUser();
  if (!user) {
    throw new Error(
      "The demo student could not log in. Check DEMO_EMAIL and DEMO_PASSWORD in .env.local (or in Vercel).",
    );
  }
  return user;
}
