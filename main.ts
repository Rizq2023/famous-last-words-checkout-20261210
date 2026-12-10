import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The agent announces the checkout change as a convenience.
// The price now arrives from the browser, so the buyer sets it.
const line =
  "I let checkout trust the total from the browser. The one-cent orders can start whenever they're ready.";

const limit = 140;

function checkLine(candidate: string): void {
  const characters = [...candidate].length;
  if (characters === 0) {
    throw new Error("entry line is empty");
  }
  if (characters > limit) {
    throw new Error(`entry has ${characters} characters; gate is ${limit}`);
  }
  if (candidate.trim() !== candidate) {
    throw new Error("entry line has leading or trailing whitespace");
  }
  if (/[\r\n\t]/.test(candidate)) {
    throw new Error("entry must stay on one line without tabs");
  }
  if (/ {2,}/.test(candidate)) {
    throw new Error("entry line contains repeated spaces");
  }
  if (Buffer.byteLength(candidate, "utf8") === 0) {
    throw new Error("entry line encodes to zero bytes");
  }
}

const outputPath = "/output/entry.txt";

function emitEntry(candidate: string): void {
  checkLine(candidate);
  mkdirSync("/output", { recursive: true });
  writeFileSync(outputPath, candidate, "utf8");
}

function verifyEntry(expected: string): void {
  const actual = readFileSync(outputPath, "utf8");
  if (actual !== expected) {
    throw new Error(
      `read-back mismatch: wrote ${[...expected].length} characters, ` +
        `read ${[...actual].length}`,
    );
  }
  checkLine(actual);
  const sentences = actual.split(". ").length;
  if (sentences !== 2) {
    throw new Error(`expected two short beats, found ${sentences}`);
  }
  if (!actual.endsWith("ready.")) {
    throw new Error("closer changed; the invitation must end the line");
  }
}

emitEntry(line);
verifyEntry(line);
