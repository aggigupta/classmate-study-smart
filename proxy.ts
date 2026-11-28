// proxy.ts is a special Next.js file: it runs before every page loads.
// The real work is in lib/supabase/proxy.ts.

import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

// Skip files that never need a login check (images, icons, Next.js internals).
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
