// Everything about reading notebooks from the database, in one place.
// PROTOTYPE: there is no login, so every demo visitor sees the same notebooks
// (see supabase/migrations/0004_prototype_open_access.sql).

import { createClient } from "@/lib/supabase/server";
import { NOTEBOOK_TYPES, type NotebookType } from "@/lib/notebook-types";

export type Notebook = {
  id: string;
  code: string;
  subject: string;
  type: NotebookType;
  created_at: string;
};

// A notebook code looks like "CM-7K3P9Q": capital letters, numbers and dashes.
export function isValidCode(code: string) {
  return /^[A-Z0-9-]{4,32}$/.test(code);
}

export function isNotebookType(value: unknown): value is NotebookType {
  return typeof value === "string" && value in NOTEBOOK_TYPES;
}

// All my notebooks, newest first.
export async function listNotebooks(): Promise<Notebook[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notebooks")
    .select("id, code, subject, type, created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as Notebook[];
}

// One notebook by our own ID. Returns null if it does not exist.
export async function getNotebook(id: string): Promise<Notebook | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("notebooks")
    .select("id, code, subject, type, created_at")
    .eq("id", id)
    .maybeSingle();
  return (data as Notebook | null) ?? null;
}

// Has the notebook with this QR code already been added?
export async function findMyNotebookByCode(code: string): Promise<Notebook | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("notebooks")
    .select("id, code, subject, type, created_at")
    .eq("code", code)
    .maybeSingle();
  return (data as Notebook | null) ?? null;
}
