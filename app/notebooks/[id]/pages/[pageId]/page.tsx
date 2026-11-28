// One page of a notebook ("/notebooks/<id>/pages/<pageId>"): the big photo.
// Below the photo: the handwriting as typed text (read by AI, and editable).

import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo-ai";
import { getNotebook } from "@/lib/notebooks";
import { getPage } from "@/lib/pages";
import { deletePage } from "../../actions";
import { DeleteButton } from "./DeleteButton";
import { PageText } from "./PageText";

export default async function PageView({ params }: PageProps<"/notebooks/[id]/pages/[pageId]">) {
  const { id, pageId } = await params;
  await requireUser(`/notebooks/${id}/pages/${pageId}`);

  const notebook = await getNotebook(id);
  if (!notebook) notFound();
  const page = await getPage(notebook.id, pageId);
  if (!page) notFound();

  // .bind() fills in the notebook and page, so the button only has to "press" the action.
  const deleteThisPage = deletePage.bind(null, notebook.id, page.id);

  return (
    <div className="space-y-6">
      <Link href={`/notebooks/${notebook.id}`} className="text-lg font-semibold text-navy underline">
        ‹ {notebook.subject}
      </Link>

      <h1 className="text-3xl font-extrabold">Page {page.number}</h1>

      {page.imageUrl && (
        <a href={page.imageUrl} target="_blank" rel="noreferrer" className="block">
          {/* eslint-disable-next-line @next/next/no-img-element -- private photo link from Supabase */}
          <img src={page.imageUrl} alt={`Photo of page ${page.number}`} className="w-full rounded-xl ring-1 ring-slate-200" />
          <span className="mt-2 block text-center text-slate-600">Tap the photo to open it full size.</span>
        </a>
      )}

      {/* key= makes the box start fresh when the text changes (for example after "Read again") */}
      <PageText
        key={page.text_read_at ?? "unread"}
        notebookId={notebook.id}
        pageId={page.id}
        text={page.text}
        demoMode={isDemoMode()}
      />

      <form action={deleteThisPage}>
        <DeleteButton />
      </form>
    </div>
  );
}
