// "My Notebooks" ("/notebooks").
// Lists every notebook the student has added, each with its colour band.

import Link from "next/link";
import { NOTEBOOK_TYPES } from "@/lib/notebook-types";
import { listNotebooks } from "@/lib/notebooks";

export default async function NotebooksPage() {
  const notebooks = await listNotebooks();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">My Notebooks</h1>
        <p className="mt-1 text-lg text-slate-600">Same Classmate. Smarter study.</p>
        <p className="mt-3 rounded-xl border-2 border-dashed border-project bg-orange-50 p-3 font-semibold text-project">
          Demo: there is no login, so everyone trying this demo sees the same notebooks. Please use sample notes,
          not private ones.
        </p>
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
    </div>
  );
}
