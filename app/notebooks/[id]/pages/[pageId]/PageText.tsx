"use client";
// Shows the typed text of a page, with buttons to (re)read it with AI or fix it by hand.

import { useState, useTransition } from "react";
import { readPageText, savePageText } from "../../actions";

// demoMode = true when there is no API key: the text is a sample, not really read from the photo.
type Props = { notebookId: string; pageId: string; text: string | null; demoMode: boolean };

export function PageText({ notebookId, pageId, text, demoMode }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(text ?? "");
  const [error, setError] = useState("");
  // useTransition = "do this in the background and tell me while it is busy".
  const [isReading, startReading] = useTransition();
  const [isSaving, startSaving] = useTransition();

  function readWithAI() {
    setError("");
    startReading(async () => {
      const result = await readPageText(notebookId, pageId);
      if (result.error) setError(result.error);
    });
  }

  function save() {
    setError("");
    startSaving(async () => {
      const result = await savePageText(notebookId, pageId, draft);
      if (result.error) setError(result.error);
      else setEditing(false);
    });
  }

  return (
    <section className="card space-y-4">
      <h2 className="text-2xl font-bold">Typed text</h2>

      {/* Honest label: in demo mode the text is a sample, not read from this photo. */}
      {demoMode && (
        <p className="rounded-xl border-2 border-dashed border-project bg-orange-50 p-3 font-semibold text-project">
          Demo mode: the AI is not connected, so this shows sample notes for the subject. It is not read from your
          photo.
        </p>
      )}

      {editing ? (
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={12}
          className="w-full rounded-xl border-2 border-slate-300 p-3 text-lg focus:border-navy focus:outline-none"
        />
      ) : text === null ? (
        <p className="text-lg text-slate-600">This page has not been read yet.</p>
      ) : text === "" ? (
        <p className="text-lg text-slate-600">The AI did not find any handwriting on this photo.</p>
      ) : (
        // whitespace-pre-wrap keeps the line breaks from the notebook
        <p className="whitespace-pre-wrap rounded-xl bg-light-blue p-4 text-lg leading-relaxed">{text}</p>
      )}

      {isReading && (
        <p role="status" className="rounded-xl bg-light-blue p-3 text-center text-lg font-semibold">
          {demoMode ? "Adding sample notes..." : "Reading the handwriting with AI..."}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-lg font-semibold text-brand-red">
          {error}
        </p>
      )}

      {editing ? (
        <div className="space-y-3">
          <button type="button" onClick={save} disabled={isSaving} className="btn btn-red disabled:opacity-60">
            {isSaving ? "Saving..." : "Save changes"}
          </button>
          <button
            type="button"
            onClick={() => {
              setDraft(text ?? "");
              setEditing(false);
            }}
            className="btn btn-outline"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <button type="button" onClick={readWithAI} disabled={isReading} className="btn btn-red disabled:opacity-60">
            {demoMode
              ? "Fill in sample notes (demo)"
              : text === null
                ? "Read handwriting with AI"
                : "Read again with AI"}
          </button>
          {text !== null && (
            <button
              type="button"
              onClick={() => {
                setDraft(text);
                setEditing(true);
              }}
              className="btn btn-outline"
            >
              Fix mistakes (edit text)
            </button>
          )}
        </div>
      )}
    </section>
  );
}
