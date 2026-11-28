// page.tsx in the "app" folder = the home page (the "/" address).

import Link from "next/link";
import { NOTEBOOK_TYPES } from "@/lib/notebook-types";

// The 4 steps shown in "How it works".
const STEPS = [
  "Scan the QR code on the back of your notebook.",
  "Your notebook is added to My Notebooks.",
  "Take photos of your pages. They are saved online.",
  "Connect your notes with Claude, ChatGPT or Gemini.",
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Big welcome box */}
      <section className="rounded-2xl bg-light-blue p-6">
        <h1 className="text-3xl font-extrabold leading-tight">
          Same Classmate.
          <br />
          <span className="text-brand-red">Smarter study.</span>
        </h1>
        <p className="mt-3 text-lg">
          Save your handwritten notes online, not on your phone. Then study them with AI.
        </p>

        <div className="mt-6 space-y-3">
          <Link href="/notebooks" className="btn btn-red">
            Try the demo
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section>
        <h2 className="text-2xl font-bold">How it works</h2>
        <ol className="mt-4 space-y-3">
          {STEPS.map((step, index) => (
            <li key={step} className="card flex items-center gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-red text-lg font-bold text-white">
                {index + 1}
              </span>
              <span className="text-lg">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Colour bands */}
      <section>
        <h2 className="text-2xl font-bold">One colour for each subject</h2>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {Object.values(NOTEBOOK_TYPES).map((type) => (
            <div key={type.label} className="overflow-hidden rounded-xl ring-1 ring-slate-200">
              <div className={`${type.bandClass} py-2 text-center text-sm font-bold uppercase tracking-wide text-white`}>
                {type.label}
              </div>
              <div className="bg-white px-2 py-6 text-center font-semibold">Classmate</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
