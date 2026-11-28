// This code runs BEFORE every page loads (it is called from proxy.ts).
// It does two jobs:
// 1. Keeps the visitor logged in, by refreshing their login cookie when it is old.
// 2. PROTOTYPE: there is no login screen. If a visitor is not logged in yet and opens an
//    app page, we log them in automatically as the shared DEMO STUDENT.
//    (The database security rules need a logged-in user, so we always have one.)

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// App pages that need the demo student. "/n" is where QR codes point.
const APP_PAGES = ["/notebooks", "/n", "/admin"];

function isAppPage(path: string) {
  return APP_PAGES.some((page) => path === page || path.startsWith(page + "/"));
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
      // When Supabase gives us a new login cookie, pass it on to the page AND the browser.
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

  // Not logged in yet, and opening an app page -> log in as the demo student, quietly.
  // The demo password stays on the server (it comes from DEMO_PASSWORD, never the browser).
  if (!isLoggedIn && isAppPage(request.nextUrl.pathname)) {
    const email = process.env.DEMO_EMAIL;
    const password = process.env.DEMO_PASSWORD;
    if (email && password) {
      await supabase.auth.signInWithPassword({ email, password });
    }
  }

  return response;
}
