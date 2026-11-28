// layout.tsx wraps EVERY page in the app.
// Anything here (like the top bar) shows on every screen.

import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist } from "next/font/google";
import "./globals.css";

// Load a clean, easy-to-read font.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// The title and description shown in the browser tab and on Google.
export const metadata: Metadata = {
  title: "Classmate Study-Smart",
  description: "Save your handwritten Classmate notes online and study them with AI.",
};

// Colours the phone's top bar navy, to match our header.
export const viewport: Viewport = {
  themeColor: "#14213d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        {/* Top bar */}
        {/* "print:hidden" = do not print the top bar */}
        <header className="bg-navy text-white print:hidden">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-4">
            <Link href="/" className="whitespace-nowrap text-xl font-extrabold tracking-tight sm:text-2xl">
              Classmate
              <span className="ml-2 rounded-md bg-brand-red px-2 py-0.5 align-middle text-xs font-bold sm:text-sm">
                Study-Smart
              </span>
            </Link>
            <Link href="/notebooks" className="whitespace-nowrap font-semibold underline-offset-4 hover:underline">
              Notebooks
            </Link>
          </div>
        </header>

        {/* The page itself goes here */}
        <main className="mx-auto w-full max-w-xl flex-1 px-4 py-6">{children}</main>

        {/* Bottom note */}
        <footer className="mx-auto w-full max-w-xl px-4 py-6 text-center text-sm text-slate-500 print:hidden">
          A student demo for a marketing project. Not an official Classmate app.
        </footer>
      </body>
    </html>
  );
}
