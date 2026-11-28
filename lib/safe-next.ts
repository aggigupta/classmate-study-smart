// After login we send the user back to the page they wanted (the "next" page),
// for example the notebook they just scanned.
// For safety, we only allow pages on OUR website (starting with "/"),
// so nobody can make a link that logs you in and then sends you to a fake website.

export function safeNext(next: unknown, fallback = "/notebooks"): string {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
