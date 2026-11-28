// Everything that talks to Claude (the AI) lives here.
// This file only runs on the SERVER, because it uses the secret ANTHROPIC_API_KEY.

import Anthropic from "@anthropic-ai/sdk";

// The Claude model we use.
export const CLAUDE_MODEL = "claude-opus-5-5";

// Instructions for reading handwriting. ("system" = the rules Claude follows.)
const READ_HANDWRITING_RULES = `You turn photos of handwritten student notebook pages into typed text.

- Copy what is written, in the same order and with the same line breaks. Do not add, summarise, explain or correct the content.
- Keep headings, bullet points and numbered lists.
- Write maths and science as plain text, for example: H2SO4, x^2 + 3x = 0, 12.4 ml.
- For a drawing or diagram, write [Diagram: a short description].
- For a word you cannot read, write [?].
- Notes may mix English with Hindi or another Indian language. Copy each word in the script it is written in.
- If the photo has no handwriting, or is not a notebook page, reply with exactly: NO_TEXT

Reply with only the typed text. No introduction.`;

// Creates the Claude client. It reads ANTHROPIC_API_KEY from .env.local by itself.
function getClaude() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("NO_KEY");
  }
  return new Anthropic();
}

// Turns any error into a short, simple message for the student.
export function friendlyClaudeError(error: unknown): string {
  if (error instanceof Error && error.message === "NO_KEY") {
    return "The AI is not set up yet. Add your ANTHROPIC_API_KEY to .env.local and restart the app.";
  }
  if (error instanceof Anthropic.AuthenticationError) {
    return "The Claude API key is not valid. Check ANTHROPIC_API_KEY in .env.local.";
  }
  if (error instanceof Anthropic.RateLimitError) {
    return "The AI is busy right now. Please wait a minute and try again.";
  }
  if (error instanceof Anthropic.BadRequestError) {
    if (error.message.toLowerCase().includes("credit")) {
      return "Your Claude account has no credit left. Add credit at console.anthropic.com.";
    }
    return "The AI could not use this photo. Please try a clearer photo.";
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return "Could not reach the AI. Check your internet connection and try again.";
  }
  if (error instanceof Anthropic.APIError) {
    return `The AI had a problem (error ${error.status}). Please try again.`;
  }
  return "Something went wrong while reading the page. Please try again.";
}

// Sends one page photo to Claude and gets the handwriting back as text.
// Returns "" if the photo has no handwriting.
export async function readHandwriting(imageBase64: string): Promise<string> {
  const claude = getClaude();

  const response = await claude.beta.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 16000,
    // "low" effort: copying text needs good eyes, not long thinking. Faster and cheaper.
    output_config: { effort: "low" },
    // Safety fallback: if this model refuses a page, Claude retries with a backup model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: READ_HANDWRITING_RULES,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: imageBase64 } },
          { type: "text", text: "Please type out this notebook page." },
        ],
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    throw new Error("The AI would not read this page.");
  }

  // The answer can come in several "blocks"; we join the text ones together.
  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  return text === "NO_TEXT" ? "" : text;
}
