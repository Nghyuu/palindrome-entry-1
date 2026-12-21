// Longest palindromic substring length, one answer per input line.
//
// Exact characters, case-sensitive, spaces and punctuation count.
// Manacher's algorithm, O(n) per line, with separate odd and even
// radius arrays computed directly on the line itself. No sentinel
// transform (no ^ # $ padding), so lines containing those characters
// are handled like any other printable ASCII.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { join } from "node:path";

function longestPalindromeLength(s) {
  const n = s.length;
  if (n === 0) return 0;
  let best = 1;

  // Odd lengths: d1[i] = radius count, palindrome is
  // s[i - d1[i] + 1 .. i + d1[i] - 1], length 2 * d1[i] - 1.
  const d1 = new Int32Array(n);
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && s[i - k] === s[i + k]) k++;
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }

  // Even lengths: d2[i] = radius, palindrome is
  // s[i - d2[i] .. i + d2[i] - 1], length 2 * d2[i].
  const d2 = new Int32Array(n);
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && s[i - k - 1] === s[i + k]) k++;
    d2[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }

  return best;
}

function solveText(text) {
  if (text === "") return "";
  const lines = text.split("\n");
  // The last line ends with LF; nothing after that final LF is a line.
  if (lines[lines.length - 1] === "") lines.pop();
  const answers = new Array(lines.length);
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    // Input is printable ASCII with LF endings, so a trailing CR can
    // only be part of a CRLF ending, never part of the line itself.
    if (line.endsWith("\r")) line = line.slice(0, -1);
    answers[i] = String(longestPalindromeLength(line));
  }
  return answers.length === 0 ? "" : answers.join("\n") + "\n";
}

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  mkdirSync(outputDir, { recursive: true });
  try {
    chmodSync(outputDir, 0o755);
  } catch {
    // The grader's output directory may be owned by another user;
    // failing to chmod it must not fail the run.
  }

  const names = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();

  for (const name of names) {
    // latin1 keeps a one-to-one byte-to-character mapping, so every
    // printable ASCII character (spaces included) is preserved exact.
    const text = readFileSync(join(inputDir, name), "latin1");
    const outPath = join(outputDir, name.slice(0, -3) + ".out");
    writeFileSync(outPath, solveText(text), "latin1");
    try {
      chmodSync(outPath, 0o644);
    } catch {
      // Best effort only; the answer file is already written.
    }
  }
}

main();
