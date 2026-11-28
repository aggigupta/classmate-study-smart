"use server";
// Server functions for the pages of a notebook.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { friendlyClaudeError, readHandwriting } from "@/lib/claude";
import { demoHandwritingText, isDemoMode } from "@/lib/demo-ai";
import { getNotebook } from "@/lib/notebooks";
import { PHOTO_BUCKET } from "@/lib/storage";
import { createClient } from "@/lib/supabase/server";

// Called by the phone AFTER it has uploaded a photo to storage.
// Saves a row in the "pages" table that points to the photo, and returns the new page's ID.
export async function savePage(
  notebookId: string,
  imagePath: string,
): Promise<{ error?: string; pageId?: string }> {
  const user = await requireUser(`/notebooks/${notebookId}`);

  // Safety check: the photo must be inside this student's folder for this notebook.
  if (!imagePath.startsWith(`${user.id}/${notebookId}/`)) {
    return { error: "Something went wrong with this photo. Please try again." };
  }

  const supabase = await createClient();
  // The database rules also check that this notebook belongs to the student.
  const { data, error } = await supabase
    .from("pages")
    .insert({ notebook_id: notebookId, image_path: imagePath })
    .select("id")
    .single();
  if (error) return { error: "Could not save the page. Please try again." };

  // Tell Next.js to show the new page in the list.
  revalidatePath(`/notebooks/${notebookId}`);
  return { pageId: data.id };
}

// Reads the handwriting on one page with Claude and saves it as text.
export async function readPageText(notebookId: string, pageId: string): Promise<{ error?: string }> {
  await requireUser(`/notebooks/${notebookId}/pages/${pageId}`);
  const supabase = await createClient();

  // 1. Find the page (only works if it is ours).
  const { data: page } = await supabase.from("pages").select("image_path").eq("id", pageId).maybeSingle();
  if (!page) return { error: "Page not found." };

  let text: string;
  if (isDemoMode()) {
    // DEMO MODE (no API key): use sample notes for this notebook's subject.
    const notebook = await getNotebook(notebookId);
    if (!notebook) return { error: "Notebook not found." };
    text = await demoHandwritingText(notebook.subject, notebook.type);
  } else {
    // REAL MODE:
    // 2. Download the photo from storage and turn it into base64 text, which Claude accepts.
    const { data: photo, error: downloadError } = await supabase.storage.from(PHOTO_BUCKET).download(page.image_path);
    if (downloadError || !photo) return { error: "Could not open the photo. Please try again." };
    const imageBase64 = Buffer.from(await photo.arrayBuffer()).toString("base64");

    // 3. Ask Claude to read it.
    try {
      text = await readHandwriting(imageBase64);
    } catch (error) {
      return { error: friendlyClaudeError(error) };
    }
  }

  // 4. Save the text in the database.
  const { error } = await supabase
    .from("pages")
    .update({ text, text_read_at: new Date().toISOString() })
    .eq("id", pageId);
  if (error) return { error: "Could not save the text. Please try again." };

  revalidatePath(`/notebooks/${notebookId}`);
  revalidatePath(`/notebooks/${notebookId}/pages/${pageId}`);
  return {};
}

// Saves the student's own corrections to the text.
export async function savePageText(notebookId: string, pageId: string, text: string): Promise<{ error?: string }> {
  await requireUser(`/notebooks/${notebookId}/pages/${pageId}`);
  const supabase = await createClient();
  const { error } = await supabase
    .from("pages")
    .update({ text: text.trim(), text_read_at: new Date().toISOString() })
    .eq("id", pageId);
  if (error) return { error: "Could not save your changes. Please try again." };

  revalidatePath(`/notebooks/${notebookId}`);
  revalidatePath(`/notebooks/${notebookId}/pages/${pageId}`);
  return {};
}

// The "Delete this page" button: removes the photo AND the row.
export async function deletePage(notebookId: string, pageId: string) {
  await requireUser(`/notebooks/${notebookId}`);
  const supabase = await createClient();

  // Find the page first (we only find it if it is ours), so we know which photo to remove.
  const { data: page } = await supabase.from("pages").select("image_path").eq("id", pageId).maybeSingle();
  if (page) {
    await supabase.storage.from(PHOTO_BUCKET).remove([page.image_path]);
    await supabase.from("pages").delete().eq("id", pageId);
  }

  revalidatePath(`/notebooks/${notebookId}`);
  redirect(`/notebooks/${notebookId}`);
}
