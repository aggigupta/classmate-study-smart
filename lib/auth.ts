// Small helpers to find out WHO is logged in.

import { redirect } from "next/navigation";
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

// Use this at the top of a private page.
// If nobody is logged in, it sends them to the login page,
// and after login they come back to `nextPath`.
export async function requireUser(nextPath: string): Promise<CurrentUser> {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}
