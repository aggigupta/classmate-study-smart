// "/admin/qr" — makes a printable QR code for a NEW notebook, for the demo.
// Everything is done on the server:
//   1. pick a random notebook code (like CM-7K3P9Q), unless one is already in the link
//   2. build the link the QR code opens: <your website>/n/CM-7K3P9Q?type=lab
//   3. draw the QR code as a picture
// The code and type are kept in the page address, so printing shows the same code.

import Link from "next/link";
import { headers } from "next/headers";
import { randomInt } from "node:crypto";
import QRCode from "qrcode";
import { requireUser } from "@/lib/auth";
import { NOTEBOOK_TYPES, type NotebookType } from "@/lib/notebook-types";
import { isNotebookType, isValidCode } from "@/lib/notebooks";
import { PrintButton } from "./PrintButton";

// No 0/O or 1/I, so the printed code is easy to read.
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function makeCode() {
  let code = "CM-";
  for (let i = 0; i < 6; i++) code += LETTERS[randomInt(LETTERS.length)];
  return code;
}

// The website address to put inside the QR code.
async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
}

export default async function QrPage({ searchParams }: PageProps<"/admin/qr">) {
  await requireUser("/admin/qr");

  const params = await searchParams;
  const type: NotebookType = isNotebookType(params.type) ? params.type : "notes";
  const code = typeof params.code === "string" && isValidCode(params.code) ? params.code : makeCode();
  const band = NOTEBOOK_TYPES[type];

  const base = await siteUrl();
  const link = `${base}/n/${code}?type=${type}`;
  const qrImage = await QRCode.toDataURL(link, {
    width: 600,
    margin: 1,
    color: { dark: "#14213d", light: "#ffffff" },
  });

  return (
    <div className="space-y-6">
      {/* Controls (hidden when printing) */}
      <div className="space-y-4 print:hidden">
        <h1 className="text-3xl font-extrabold">Make a notebook QR code</h1>

        <div>
          <p className="text-lg font-semibold">Notebook type</p>
          <div className="mt-2 grid grid-cols-3 gap-3">
            {Object.entries(NOTEBOOK_TYPES).map(([value, t]) => (
              <Link
                key={value}
                href={`/admin/qr?type=${value}&code=${code}`}
                className={`${t.bandClass} rounded-xl py-3 text-center text-lg font-bold text-white ${
                  value === type ? "ring-4 ring-navy ring-offset-2" : "opacity-70"
                }`}
              >
                {t.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* The sticker for the back of the notebook (this is what gets printed) */}
      <div className="mx-auto max-w-xs overflow-hidden rounded-2xl bg-white ring-2 ring-navy">
        <div className={`${band.bandClass} py-2 text-center text-lg font-bold uppercase tracking-wide text-white`}>
          {band.label}
        </div>
        <div className="space-y-3 p-5 text-center">
          <p className="text-xl font-extrabold">Classmate Study-Smart</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- a generated picture, not a file */}
          <img src={qrImage} alt={`QR code for notebook ${code}`} className="mx-auto w-full" />
          <p className="text-lg font-semibold">Scan to save your notes online</p>
          <p className="font-mono text-lg tracking-widest">{code}</p>
        </div>
      </div>

      <div className="space-y-3 print:hidden">
        <PrintButton />
        <Link href={`/admin/qr?type=${type}`} className="btn btn-outline">
          Make a new code
        </Link>
        {/* For testing on a computer, where you cannot scan your own screen */}
        <a href={link} className="btn btn-outline">
          Open the link (test without scanning)
        </a>
        <p className="break-all text-slate-600">The QR code opens: {link}</p>
        {link.includes("localhost") && (
          <p className="rounded-xl bg-light-blue p-3 text-lg">
            Tip: a phone cannot open &quot;localhost&quot; (that means &quot;this computer&quot;). Scanning with a
            real phone will work after Step 7, when the app is online.
          </p>
        )}
      </div>
    </div>
  );
}
