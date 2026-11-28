"use server";
// Runs on the server when the student presses "Add notebook".

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isNotebookType, isValidCode } from "@/lib/notebooks";
import { createClient } from "@/lib/supabase/server";

export type AddState = { error?: string };

export async function addNotebook(_prev: AddState, formData: FormData): Promise<AddState> {
  const code = String(formData.get("code") ?? "");
  const subject = String(formData.get("subject") ?? "").trim();
  const type = formData.get("type");

  await requireUser(`/n/${code}`);

  // Check the answers before saving.
  if (!isValidCode(code)) return { error: "This QR code is not a Classmate notebook code." };
  if (!subject) return { error: "Please type a subject name, for example Physics." };
  if (subject.length > 40) return { error: "The subject name is too long (40 letters at most)." };
  if (!isNotebookType(type)) return { error: "Please choose Notes, Lab or Project." };

  const supabase = await createClient();
  // user_id is filled in automatically by the database (it uses the logged-in user).
  const { data, error } = await supabase
    .from("notebooks")
    .insert({ code, subject, type })
    .select("id")
    .single();

  if (error) {
    // 23505 = "this code is already in the table" -> another student owns this notebook.
    if (error.code === "23505") return { error: "This notebook is already linked to another student." };
    return { error: error.message };
  }

  revalidatePath("/notebooks");
  redirect(`/notebooks/${data.id}`);
}
