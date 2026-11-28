// "My Notebooks" ("/notebooks") — a PRIVATE page: you must be logged in.
// Lists every notebook the student has added, each with its colour band.

import Link from "next/link";
import { logOut } from "@/app/auth/actions";
import { requireUser } from "@/lib/auth";
import { NOTEBOOK_TYPES } from "@/lib/notebook-types";
import { listNotebooks } from "@/lib/notebooks";

export default async function NotebooksPage() {
  // If nobody is logged in, this sends them to the login page.
  const user = await requireUser("/notebooks");
  const notebooks = await listNotebooks();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">My Notebooks</h1>
        <p className="mt-1 text-lg text-slate-600">Logged in as {user.email}</p>
      </div>

      {notebooks.length === 0 ? (
        <div className="card text-center text-lg">
          <p className="font-semibold">No notebooks yet.</p>
          <p className="mt-1 text-slate-600">Scan the QR code on the back of a Classmate notebook to add it.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {notebooks.map((notebook) => {
            const type = NOTEBOOK_TYPES[notebook.type];
            return (
              <li key={notebook.id}>
                <Link
                  href={`/notebooks/${notebook.id}`}
                  className="flex overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 hover:ring-navy"
                >
                  {/* The colour band on the left */}
                  <span className={`${type.bandClass} w-4 shrink-0`} />
                  <span className="flex flex-1 items-center justify-between gap-3 p-4">
                    <span>
                      <span className="block text-xl font-bold">{notebook.subject}</span>
                      <span className={`${type.textClass} text-base font-semibold`}>{type.label}</span>
                    </span>
                    <span aria-hidden className="text-2xl text-slate-400">›</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {/* A form with a server function: pressing the button logs you out. */}
      <form action={logOut}>
        <button type="submit" className="btn btn-outline">
          Log out
        </button>
      </form>
    </div>
  );
}
