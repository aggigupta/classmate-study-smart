// DEMO MODE: used when there is no ANTHROPIC_API_KEY in .env.local.
// Instead of really reading the photo, we fill in realistic SAMPLE notes for the subject,
// so the prototype can be shown without paying for an AI account.
// The app always labels this text as a sample, so nobody thinks the AI really read it.

import type { NotebookType } from "@/lib/notebook-types";

// Demo mode is on when no API key is set.
export function isDemoMode() {
  return !process.env.ANTHROPIC_API_KEY;
}

// Sample notes for some common subjects. The subject name is matched loosely.
const SAMPLES: { match: RegExp; text: string }[] = [
  {
    match: /chem/i,
    text: `Experiment: Acid-base titration
Aim: To find the strength of the given HCl solution using 0.1 N NaOH.
Apparatus: burette, pipette, conical flask, phenolphthalein indicator

Observations:
1. 12.4 ml
2. 12.5 ml
3. 12.4 ml
Mean volume = 12.43 ml

Calculation: N1V1 = N2V2
N1 x 10 = 0.1 x 12.43  ->  N1 = 0.124 N

Result: Strength of HCl is about 0.124 N
Precautions: rinse the burette, read the lower meniscus, add NaOH drop by drop near the end point.`,
  },
  {
    match: /phys/i,
    text: `Newton's Laws of Motion

1. First law (inertia): a body stays at rest or keeps moving in a straight line unless a force acts on it.
2. Second law: F = m x a  (force = mass x acceleration). Unit of force = newton (N).
3. Third law: every action has an equal and opposite reaction.

Example: m = 2 kg, a = 3 m/s^2
F = 2 x 3 = 6 N

Remember: momentum p = m x v`,
  },
  {
    match: /math|calc|algebra/i,
    text: `Quadratic Equations

Standard form: ax^2 + bx + c = 0
Formula: x = (-b ± √(b^2 - 4ac)) / 2a
Discriminant D = b^2 - 4ac
• D > 0 -> two real roots
• D = 0 -> two equal roots
• D < 0 -> no real roots

Example: x^2 - 5x + 6 = 0
(x - 2)(x - 3) = 0  ->  x = 2 or x = 3`,
  },
  {
    match: /bio/i,
    text: `Photosynthesis

6CO2 + 6H2O --(sunlight, chlorophyll)--> C6H12O6 + 6O2

Where: in the chloroplasts of leaf cells
Two stages:
1. Light reaction (in the grana): water splits, O2 is released, ATP is made
2. Dark reaction / Calvin cycle (in the stroma): CO2 is fixed into glucose

[Diagram: a leaf cell with chloroplasts labelled]`,
  },
  {
    match: /hist|civics|social/i,
    text: `The Indian National Movement

1885 - Indian National Congress founded
1905 - Partition of Bengal, Swadeshi movement
1920 - Non-Cooperation Movement (Gandhi ji)
1930 - Dandi March (Salt Satyagraha)
1942 - Quit India Movement
15 Aug 1947 - Independence

Key idea: non-violence (ahimsa) and mass participation`,
  },
];

// Fallback samples when the subject does not match any of the above.
const BY_TYPE: Record<NotebookType, (subject: string) => string> = {
  notes: (subject) => `${subject} - Class notes

Topic: Main ideas from today's lecture
1. Definition of the key term, written from the board
2. One solved example, step by step
3. Points to remember:
   • Important for the exam
   • Common mistake to avoid

Homework: revise this chapter and solve Q1 to Q5.`,
  lab: (subject) => `${subject} - Experiment record

Aim: (what we want to find out)
Apparatus: (list of equipment)
Observations:
| Reading | Value |
| 1 | 12.4 |
| 2 | 12.5 |
| 3 | 12.4 |
Mean = 12.43

Result: (final answer with unit)
Precautions: take readings carefully, repeat 3 times.`,
  project: (subject) => `${subject} - Project plan

Title: (project title)
Team: 3 members
Steps:
1. Research the topic (week 1)
2. Collect data / make the model (week 2)
3. Write the report and make the chart (week 3)

To do: ask ma'am about the submission date.`,
};

// Returns sample notes for a notebook, after a short pause so the
// "Reading..." message is visible, like the real AI.
export async function demoHandwritingText(subject: string, type: NotebookType): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  const sample = SAMPLES.find((s) => s.match.test(subject));
  return sample ? sample.text : BY_TYPE[type](subject);
}
