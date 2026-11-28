"use client";
// The form a student sees after scanning a NEW notebook's QR code.

import { useActionState } from "react";
import { NOTEBOOK_TYPES, type NotebookType } from "@/lib/notebook-types";
import { addNotebook, type AddState } from "./actions";

type Props = { code: string; suggestedType: NotebookType };

export function AddNotebookForm({ code, suggestedType }: Props) {
  const [state, formAction, isPending] = useActionState<AddState, FormData>(addNotebook, {});

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="code" value={code} />

      <label className="block">
        <span className="text-lg font-semibold">Subject name</span>
        <input
          name="subject"
          required
          maxLength={40}
          placeholder="For example: Physics"
          className="mt-1 w-full rounded-xl border-2 border-slate-300 px-4 py-3 text-lg focus:border-navy focus:outline-none"
        />
      </label>

      <fieldset>
        <legend className="text-lg font-semibold">Notebook type</legend>
        <div className="mt-2 grid grid-cols-3 gap-3">
          {Object.entries(NOTEBOOK_TYPES).map(([value, type]) => (
            // A radio button styled as a big coloured tile. "has-checked:" adds a ring when chosen.
            <label
              key={value}
              className="cursor-pointer overflow-hidden rounded-xl ring-2 ring-slate-200 has-checked:ring-4 has-checked:ring-navy"
            >
              <input
                type="radio"
                name="type"
                value={value}
                defaultChecked={value === suggestedType}
                className="sr-only"
              />
              <span className={`${type.bandClass} block py-3 text-center text-lg font-bold text-white`}>
                {type.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-lg font-semibold text-brand-red">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={isPending} className="btn btn-red disabled:opacity-60">
        {isPending ? "Adding..." : "Add notebook"}
      </button>
    </form>
  );
}
