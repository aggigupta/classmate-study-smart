"use client";
// The "Take a photo" and "Upload from gallery" buttons.
// This runs on the PHONE, so it can open the camera and send the photo straight to the cloud.

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PHOTO_BUCKET } from "@/lib/storage";
import { readPageText, savePage } from "./actions";

// Phone photos are huge (often 4000 pixels wide, 5 MB or more).
// We shrink them to at most 2000 pixels on the longest side: still sharp enough to read
// handwriting, but about 10 times smaller, so uploads are fast even on mobile data.
const MAX_SIDE = 2000;

async function shrinkPhoto(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("shrink failed"))), "image/jpeg", 0.85),
  );
}

// demoMode = true when there is no API key (sample notes instead of real AI).
type Props = { notebookId: string; userId: string; demoMode: boolean };

export function UploadPages({ notebookId, userId, demoMode }: Props) {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ""; // so the same photo can be chosen again later
    if (files.length === 0) return;

    setBusy(true);
    setError("");
    const supabase = createClient();

    for (const [index, file] of files.entries()) {
      const which = files.length > 1 ? ` ${index + 1} of ${files.length}` : "";
      setStatus(`Saving page${which}...`);
      let pageId: string | undefined;
      try {
        const photo = await shrinkPhoto(file);
        // Each photo goes in: <your user id>/<notebook id>/<random name>.jpg
        const path = `${userId}/${notebookId}/${crypto.randomUUID()}.jpg`;
        const upload = await supabase.storage.from(PHOTO_BUCKET).upload(path, photo, { contentType: "image/jpeg" });
        if (upload.error) throw new Error("upload failed");

        const saved = await savePage(notebookId, path);
        if (saved.error) throw new Error(saved.error);
        pageId = saved.pageId;
      } catch {
        setError(`Page "${file.name}" could not be saved. Please use a JPG or PNG photo and try again.`);
        break;
      }

      // The photo is safe in the cloud now. Next, ask the AI to read the handwriting.
      // If this fails, the page is still saved: the student can press "Read handwriting" later.
      if (pageId) {
        setStatus(demoMode ? `Adding sample notes to page${which} (demo)...` : `Reading the handwriting on page${which} with AI...`);
        const read = await readPageText(notebookId, pageId);
        if (read.error) setError(`The page was saved, but: ${read.error}`);
      }
    }

    setStatus("");
    setBusy(false);
  }

  // The real file inputs are hidden; the big labels around them act as the buttons.
  const button = "btn cursor-pointer has-disabled:cursor-wait has-disabled:opacity-60";
  return (
    <div className="space-y-3">
      <label className={`${button} btn-red`}>
        📷 Take a photo
        {/* capture="environment" opens the back camera on phones */}
        <input type="file" accept="image/*" capture="environment" onChange={handleFiles} disabled={busy} className="sr-only" />
      </label>
      <label className={`${button} btn-outline`}>
        🖼️ Upload from gallery
        <input type="file" accept="image/*" multiple onChange={handleFiles} disabled={busy} className="sr-only" />
      </label>

      {status && (
        <p role="status" className="rounded-xl bg-light-blue p-3 text-center text-lg font-semibold">
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-lg font-semibold text-brand-red">
          {error}
        </p>
      )}
    </div>
  );
}
