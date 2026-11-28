"use client";
// The three "Connect" buttons. Tapping one:
//   1. copies the notes to the phone's clipboard (so they can be pasted)
//   2. opens that AI's website in a new tab
// Nothing is sent to the AI by our app: the student decides what to paste.

import { useState } from "react";

const AI_APPS = [
  { name: "Claude", url: "https://claude.ai/new" },
  { name: "ChatGPT", url: "https://chatgpt.com/" },
  { name: "Gemini", url: "https://gemini.google.com/app" },
];

// Copies text using a hidden text box. Returns true if it worked.
function copyWithHiddenTextBox(text: string): boolean {
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.style.position = "fixed";
  box.style.opacity = "0";
  document.body.appendChild(box);
  box.select();
  box.setSelectionRange(0, text.length); // needed on iPhones
  let worked = false;
  try {
    worked = document.execCommand("copy");
  } catch {
    worked = false;
  }
  box.remove();
  return worked;
}

type Props = { message: string; pageCount: number };

export function ConnectButtons({ message, pageCount }: Props) {
  // null = nothing copied yet; "" = copied with "Just copy"; "Claude" etc. = copied for that AI.
  const [copiedFor, setCopiedFor] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);

  // Copy the notes. This must happen inside the tap itself, or the phone may block it.
  function copyNotes(forWhat: string) {
    setCopyFailed(false);
    // Way 1 (works on most phones): put the notes in a hidden text box, select it, and "copy".
    if (copyWithHiddenTextBox(message)) {
      setCopiedFor(forWhat);
      return;
    }
    // Way 2 (newer browsers): the Clipboard API.
    if (!navigator.clipboard) {
      setCopyFailed(true);
      return;
    }
    navigator.clipboard
      .writeText(message)
      .then(() => setCopiedFor(forWhat))
      .catch(() => setCopyFailed(true));
  }

  return (
    <div className="space-y-3">
      {AI_APPS.map((ai) => (
        // A normal link that opens the AI in a new tab; onClick also copies the notes.
        <a
          key={ai.name}
          href={ai.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => copyNotes(ai.name)}
          className="btn btn-navy justify-between"
        >
          <span>Connect with {ai.name}</span>
          <span aria-hidden>↗</span>
        </a>
      ))}

      <button type="button" onClick={() => copyNotes("")} className="btn btn-outline">
        📋 Just copy my notes
      </button>

      {copiedFor !== null && !copyFailed && (
        <p role="status" className="rounded-xl bg-green-50 p-3 text-lg font-semibold text-green-800">
          ✓ {pageCount === 1 ? "1 page" : `${pageCount} pages`} of notes copied!{" "}
          {copiedFor ? `In ${copiedFor}, long-press the message box, tap Paste, then Send.` : "Paste them anywhere."}
        </p>
      )}
      {copyFailed && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-lg font-semibold text-brand-red">
          Could not copy automatically. Select the notes below and copy them by hand.
        </p>
      )}

      {/* What exactly gets copied, so students can see it (and copy by hand if needed) */}
      <details className="card">
        <summary className="cursor-pointer text-lg font-semibold">See what gets copied</summary>
        <p className="mt-3 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-xl bg-light-blue p-3">{message}</p>
      </details>
    </div>
  );
}
