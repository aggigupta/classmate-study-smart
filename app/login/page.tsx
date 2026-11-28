// The Log in page ("/login").
// The link can include "?next=/somewhere" = where to go after logging in.

import { LoginForm } from "@/app/auth/LoginForm";
import { safeNext } from "@/lib/safe-next";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return <LoginForm next={safeNext(next)} />;
}
