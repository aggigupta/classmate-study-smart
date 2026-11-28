// "Connect with AI" ("/notebooks/<id>/connect").
// Simple idea: we copy ALL the notes of this notebook, and open the student's favourite AI
// (Claude, ChatGPT or Gemini). The student pastes the notes there and studies.

import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { NOTEBOOK_TYPES } from "@/lib/notebook-types";
import { getNotebook } from "@/lib/notebooks";
import { getNotebookNotes } from "@/lib/pages";
import { ConnectButtons } from "./ConnectButtons";

export default async function ConnectPage({ params }: PageProps<"/notebooks/[id]/connect">) {
  const { id } = await params;
  await requireUser(`/notebooks/${id}/connect`);

  const notebook = await getNotebook(id);
  if (!notebook) notFound();
  const pages = await getNotebookNotes(notebook.id);
  const type = NOTEBOOK_TYPES[notebook.type];

  // The message that gets copied: a short request + all the notes, page by page.
  const message =
    `I am studying ${notebook.subject}. Below are my class notes from my Classmate notebook.\n` +
    `Please help me study them: summarise them, explain anything difficult in simple English, ` +
    `and quiz me with practice questions.\n\n` +
    pages.map((page) => `--- Page ${page.number} ---\n${page.text}`).join("\n\n");

  return (
    <div className="space-y-5">
      <Link href={`/notebooks/${notebook.id}`} className="text-lg font-semibold text-navy underline">
        ‹ {notebook.subject}
      </Link>

      <div>
        <p className={`${type.textClass} font-bold uppercase tracking-wide`}>{type.label}</p>
        <h1 className="text-3xl font-extrabold">Connect your notes</h1>
        <p className="mt-1 text-lg text-slate-600">
          Study your {notebook.subject} notes with the AI you already use.
        </p>
      </div>

      {pages.length === 0 ? (
        <div className="card space-y-3 text-center text-lg">
          <p className="font-semibold">No notes to connect yet.</p>
          <p className="text-slate-600">Add a photo of a page first.</p>
          <Link href={`/notebooks/${notebook.id}`} className="btn btn-red">
            Add a page
          </Link>
        </div>
      ) : (
        <>
          <ol className="card list-inside list-decimal space-y-1 text-lg">
            <li>Tap an AI below.</li>
            <li>Your notes are copied and the AI opens.</li>
            <li>Paste them in the chat box and press Send.</li>
          </ol>
          <ConnectButtons message={message} pageCount={pages.length} />
        </>
      )}
    </div>
  );
}
