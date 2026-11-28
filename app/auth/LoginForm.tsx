"use client";
// "use client" means this part runs in the BROWSER, so it can react to clicks and typing.

import { useActionState } from "react";
import { demoLogIn, logIn, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  // useActionState runs a server function and remembers its answer (for example an error).
  const [demoState, demoAction, demoPending] = useActionState<LoginState, FormData>(demoLogIn, {});
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(logIn, {});

  return (
    <div className="card space-y-5">
      <h1 className="text-3xl font-extrabold">Log in</h1>
      {next.startsWith("/n/") && (
        <p className="rounded-xl bg-light-blue p-3 text-lg">Log in to add this notebook to your account.</p>
      )}

      {/* 1. The quick way: one tap, no typing */}
      <form action={demoAction}>
        <input type="hidden" name="next" value={next} />
        <button type="submit" disabled={demoPending} className="btn btn-red disabled:opacity-60">
          {demoPending ? "Please wait..." : "Enter as demo student"}
        </button>
      </form>
      {demoState.error && <ErrorMessage text={demoState.error} />}

      <p className="text-center text-slate-500">or log in with email</p>

      {/* 2. The normal way: email and password */}
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <label className="block">
          <span className="text-lg font-semibold">Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={state.email}
            className="mt-1 w-full rounded-xl border-2 border-slate-300 px-4 py-3 text-lg focus:border-navy focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="text-lg font-semibold">Password</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="mt-1 w-full rounded-xl border-2 border-slate-300 px-4 py-3 text-lg focus:border-navy focus:outline-none"
          />
        </label>
        {state.error && <ErrorMessage text={state.error} />}
        <button type="submit" disabled={isPending} className="btn btn-navy disabled:opacity-60">
          {isPending ? "Please wait..." : "Log in"}
        </button>
      </form>
    </div>
  );
}

function ErrorMessage({ text }: { text: string }) {
  return (
    <p role="alert" className="rounded-xl bg-red-50 p-3 text-lg font-semibold text-brand-red">
      {text}
    </p>
  );
}
