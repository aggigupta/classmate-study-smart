"use client";
// A delete button that asks "Are you sure?" first, so nobody deletes a page by mistake.

import { useFormStatus } from "react-dom";

export function DeleteButton() {
  // useFormStatus tells us when the form is busy, so we can show "Deleting...".
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (!confirm("Delete this page? The photo will be removed from the cloud.")) event.preventDefault();
      }}
      className="btn border-2 border-brand-red bg-white text-brand-red hover:bg-red-50 disabled:opacity-60"
    >
      {pending ? "Deleting..." : "Delete this page"}
    </button>
  );
}
