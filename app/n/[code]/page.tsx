// "/n/CM-7K3P9Q" — the page a QR code opens. ("n" is short for notebook.)
// - Already added this notebook? Go straight to it.
// - New notebook? Show a short form to add it to "My Notebooks".
// You must be logged in (proxy.ts sends you to the login page first).

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { findMyNotebookByCode, isNotebookType, isValidCode } from "@/lib/notebooks";
import { AddNotebookForm } from "./AddNotebookForm";

export default async function ScanPage({ params, searchParams }: PageProps<"/n/[code]">) {
  const { code: rawCode } = await params;
  const { type } = await searchParams;
  const code = decodeURIComponent(rawCode).toUpperCase();

  await requireUser(`/n/${code}`);

  if (!isValidCode(code)) {
    return (
      <div className="card space-y-2 text-center">
        <h1 className="text-2xl font-bold">This QR code does not work</h1>
        <p className="text-lg">It is not a Classmate notebook code. Please scan the code on the back of your notebook.</p>
      </div>
    );
  }

  const existing = await findMyNotebookByCode(code);
  if (existing) redirect(`/notebooks/${existing.id}`);

  return (
    <div className="card space-y-5">
      <div>
        <p className="text-lg font-semibold text-brand-red">New notebook found!</p>
        <h1 className="text-3xl font-extrabold">Add it to My Notebooks</h1>
        <p className="mt-1 text-slate-600">Notebook code: {code}</p>
      </div>
      <AddNotebookForm code={code} suggestedType={isNotebookType(type) ? type : "notes"} />
    </div>
  );
}
