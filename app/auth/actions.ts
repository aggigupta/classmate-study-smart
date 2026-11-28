"use server";
// "use server" means these functions run on the SERVER, never in the browser.
// The login page calls them when a button is pressed.
//
// PROTOTYPE NOTE: there is no sign-up. We made ONE demo student account in Supabase,
// and the "Enter as demo student" button logs in with it.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

// What the form shows after pressing a button. We also send back the email,
// so the form can keep it filled in after a mistake.
export type LoginState = { error?: string; email?: string };

// Log in with an email and password, then go to the "next" page.
async function logInWith(email: string, password: string, next: string): Promise<LoginState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const friendly = error.message.includes("Invalid login credentials")
      ? "Wrong email or password. Please try again."
      : error.message;
    return { error: friendly, email };
  }
  revalidatePath("/", "layout");
  redirect(next);
}

// The normal form: the student types an email and password.
export async function logIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  return logInWith(email, password, safeNext(formData.get("next")));
}

// The big demo button: logs in with the demo account from .env.local.
// The password stays on the server; the browser never sees it.
export async function demoLogIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = process.env.DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD;
  if (!email || !password) {
    return { error: "The demo account is not set up. Add DEMO_EMAIL and DEMO_PASSWORD to .env.local." };
  }
  const result = await logInWith(email, password, safeNext(formData.get("next")));
  return { error: result.error }; // never send the demo email back to the form
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
