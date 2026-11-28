// One notebook ("/notebooks/<id>"): add photos of pages and see all saved pages.

import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo-ai";
import { NOTEBOOK_TYPES } from "@/lib/notebook-types";
import { getNotebook } from "@/lib/notebooks";
import { listPages } from "@/lib/pages";
import { UploadPages } from "./UploadPages";

export default async function NotebookPage({ params }: PageProps<"/notebooks/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/notebooks/${id}`);

  // Only finds the notebook if it belongs to this student (Row Level Security).
  const notebook = await getNotebook(id);
  if (!notebook) notFound();
  const type = NOTEBOOK_TYPES[notebook.type];
  const pages = await listPages(notebook.id);

  return (
    <div className="space-y-6">
      <Link href="/notebooks" className="text-lg font-semibold text-navy underline">
        ‹ My Notebooks
      </Link>

      <div className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
        <div className={`${type.bandClass} px-5 py-2 text-sm font-bold uppercase tracking-wide text-white`}>
          {type.label}
        </div>
        <div className="bg-white p-5">
          <h1 className="text-3xl font-extrabold">{notebook.subject}</h1>
          <p className="mt-1 text-slate-600">
            {pages.length === 1 ? "1 page" : `${pages.length} pages`} saved online · Code {notebook.code}
          </p>
        </div>
      </div>

      {/* The big "Connect with AI" button: shown once there is at least one page */}
      {pages.length > 0 && (
        <Link href={`/notebooks/${notebook.id}/connect`} className="btn btn-navy">
          🔗 Connect with Claude / ChatGPT / Gemini
        </Link>
      )}

      <UploadPages notebookId={notebook.id} userId={user.id} demoMode={isDemoMode()} />

      {pages.length === 0 ? (
        <div className="card text-center text-lg">
          <p className="font-semibold">No pages yet.</p>
          <p className="mt-1 text-slate-600">Take a photo of a page you wrote in class.</p>
        </div>
      ) : (
        <section>
          <h2 className="text-2xl font-bold">Pages</h2>
          <ul className="mt-3 grid grid-cols-2 gap-3">
            {pages.map((page) => (
              <li key={page.id}>
                <Link
                  href={`/notebooks/${notebook.id}/pages/${page.id}`}
                  className="block overflow-hidden rounded-xl bg-white ring-1 ring-slate-200 hover:ring-navy"
                >
                  {page.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- private photo link from Supabase
                    <img src={page.imageUrl} alt={`Page ${page.number}`} className="aspect-[3/4] w-full object-cover" />
                  )}
                  <span className="block p-2 text-center">
                    <span className="block text-lg font-semibold">Page {page.number}</span>
                    <span className={`text-sm font-semibold ${page.text ? "text-lab" : "text-slate-500"}`}>
                      {page.text ? "✓ Text ready" : "Not read yet"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
