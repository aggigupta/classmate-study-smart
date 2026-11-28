// Everything about reading notebook PAGES (photos and their text) from the database.

import { createClient } from "@/lib/supabase/server";
import { PHOTO_BUCKET } from "@/lib/storage";

export type Page = {
  id: string;
  notebook_id: string;
  image_path: string;
  created_at: string;
  text: string | null; // the handwriting as typed text (null = not read yet)
  text_read_at: string | null;
  number: number; // Page 1, Page 2... (oldest first)
  imageUrl: string | null; // a private link to the photo, valid for 1 hour
};

// All pages of one notebook, oldest first, each with a link to its photo.
export async function listPages(notebookId: string): Promise<Page[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pages")
    .select("id, notebook_id, image_path, created_at, text, text_read_at")
    .eq("notebook_id", notebookId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  if (data.length === 0) return [];

  // The photos are private, so we ask Supabase for "signed" links that expire after 1 hour.
  const { data: links } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrls(data.map((page) => page.image_path), 60 * 60);

  return data.map((page, index) => ({
    ...page,
    number: index + 1,
    imageUrl: links?.[index]?.signedUrl ?? null,
  }));
}

// The typed text of every page in a notebook (only pages that have text), for the study chat.
export type NotePage = { number: number; text: string };

export async function getNotebookNotes(notebookId: string): Promise<NotePage[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pages")
    .select("text")
    .eq("notebook_id", notebookId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data
    .map((page, index) => ({ number: index + 1, text: (page.text ?? "").trim() }))
    .filter((page) => page.text.length > 0);
}

// One page (with its page number). Returns null if it is not yours or does not exist.
export async function getPage(notebookId: string, pageId: string): Promise<Page | null> {
  const pages = await listPages(notebookId);
  return pages.find((page) => page.id === pageId) ?? null;
}
