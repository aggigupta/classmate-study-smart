// This code runs BEFORE every page loads (it is called from proxy.ts).
// It does two jobs:
// 1. Keeps the user logged in, by refreshing their login cookie when it is old.
// 2. Sends people who are NOT logged in away from private pages, to the login page.

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/safe-next";

// Pages that need a login. "/n" is where QR codes point (Step 3).
const PRIVATE_PAGES = ["/notebooks", "/n", "/admin"];

function isPrivate(path: string) {
  return PRIVATE_PAGES.some((page) => path === page || path.startsWith(page + "/"));
}

export async function updateSession(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  // No Supabase settings yet? Do nothing (the pages will show a clear error).
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  // IMPORTANT: keep this line right after createServerClient. It refreshes the login.
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims);
  const path = request.nextUrl.pathname;

  // Not logged in, but trying to open a private page -> go to login.
  if (!isLoggedIn && isPrivate(path)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return redirectKeepingCookies(loginUrl, response);
  }

  // Already logged in, but on the login page -> skip it.
  if (isLoggedIn && path === "/login") {
    const nextUrl = request.nextUrl.clone();
    nextUrl.pathname = safeNext(request.nextUrl.searchParams.get("next"));
    nextUrl.search = "";
    return redirectKeepingCookies(nextUrl, response);
  }

  return response;
}

// A redirect must carry the fresh login cookie too, or the user gets logged out.
function redirectKeepingCookies(to: URL, from: NextResponse) {
  const redirect = NextResponse.redirect(to);
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}
