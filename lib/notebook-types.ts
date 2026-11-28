// The three kinds of Classmate notebook and the colour band for each.
// We keep this list in ONE place, so every screen uses the same colours.

export const NOTEBOOK_TYPES = {
  notes: { label: "Notes", bandClass: "bg-notes", textClass: "text-notes" },
  lab: { label: "Lab", bandClass: "bg-lab", textClass: "text-lab" },
  project: { label: "Project", bandClass: "bg-project", textClass: "text-project" },
} as const;

// NotebookType can only be "notes", "lab" or "project".
export type NotebookType = keyof typeof NOTEBOOK_TYPES;
