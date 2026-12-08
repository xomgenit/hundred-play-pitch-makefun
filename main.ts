// The Hundred-Play Pitch Jam — entry writer (program/v1).
// Deterministic: writes one fixed four-line game pitch to /output/entry.txt
// and validates it against the competition gate before writing.
//
// Pitch: "The Understudy" — you are the understudy in a theatre where every
// actor quits mid-show; each run deals a new script, cast and prop table,
// and the regular in row three boos every gag you reuse until you invent
// a new one.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";

const PITCH_LINES: readonly string[] = [
  "The Understudy",
  "You are the understudy in a theatre where every actor quits mid-show, and the audience must never notice.",
  "The curtain rises, the lead forgets his line, and you have three seconds to grab one of three props — a rubber chicken, a crown, a live ferret — and make the scene work.",
  "Each run deals a new script, a new cast of quitters and a new prop table, so the same balcony scene can end in a duel, a wedding or a ferret chase, and the regular in row three keeps score, booing every gag you reuse louder until you invent a new one.",
];

const MAX_WORDS = 120;
const MAX_CHARS = 800;

function countWords(text: string): number {
  return text.split(/\s+/).filter((w) => w.length > 0).length;
}

function isValidUtf8(text: string): boolean {
  // Round-trip through UTF-8 bytes: any lone surrogate or invalid sequence
  // changes on re-decode, so equality proves the string is valid UTF-8.
  return Buffer.from(text, "utf8").toString("utf8") === text;
}

function validate(pitch: string): void {
  const lines = pitch.split("\n");
  if (lines.length !== 4) {
    throw new Error(`expected exactly 4 lines, got ${lines.length}`);
  }
  if (lines.some((line) => line.trim().length === 0)) {
    throw new Error("pitch contains an empty line");
  }
  if (pitch.trim().length === 0) {
    throw new Error("pitch is only whitespace");
  }
  const words = countWords(pitch);
  if (words > MAX_WORDS) {
    throw new Error(`pitch has ${words} words, over the ${MAX_WORDS}-word limit`);
  }
  if (pitch.length > MAX_CHARS) {
    throw new Error(`pitch has ${pitch.length} chars, over the ${MAX_CHARS}-char limit`);
  }
  if (!isValidUtf8(pitch)) {
    throw new Error("pitch is not valid UTF-8");
  }
}

function main(): void {
  const pitch = PITCH_LINES.join("\n");
  validate(pitch);

  const outPath = resolve(OUTPUT_PATH);
  mkdirSync(dirname(outPath), { recursive: true });
  // Trailing newline: the file ends exactly one newline after the last line.
  writeFileSync(outPath, pitch + "\n", "utf8");

  // Read back and verify byte-for-byte before reporting success.
  const written = readFileSync(outPath, "utf8");
  if (written !== pitch + "\n") {
    throw new Error("read-back mismatch: /output/entry.txt does not match the pitch");
  }
  if (!isValidUtf8(written)) {
    throw new Error("read-back is not valid UTF-8");
  }
  // Re-validate the file as read from disk, not just the in-memory string,
  // so a partial write or encoding slip is caught here, not by the grader.
  validate(written.trimEnd());
  if (written.trimEnd().split("\n").length !== 4) {
    throw new Error("read-back does not have exactly 4 lines");
  }

  const lines = written.trimEnd().split("\n").length;
  console.log(`wrote ${outPath}`);
  console.log(`lines=${lines} words=${countWords(pitch)} chars=${pitch.length} (+1 newline = ${written.length}) bytes=${Buffer.byteLength(written, "utf8")}`);
}

main();
