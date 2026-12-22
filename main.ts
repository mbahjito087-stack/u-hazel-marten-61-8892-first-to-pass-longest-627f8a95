// Longest palindromic substring length, one answer per input line.
//
// The grader hands this program a single file in /input and expects the
// answers in /output under the matching name, so that is where the work
// happens. (When /input is absent -- a plain terminal run -- the same
// computation reads stdin and prints, which keeps local checks simple.)
//
// Method: Manacher's algorithm in its two-radii form. For every centre we
// record how far the palindrome around it reaches, separately for centres
// sitting on a character (odd lengths) and centres sitting between two
// characters (even lengths). Radii already found for a mirror centre give
// a head start, so each character is compared only a bounded number of
// times and a whole line costs linear time even when it is 5,000 copies
// of the same letter. No sentinel characters are woven into the text:
// lines may legitimately contain things like ^, # and $, so the bounds
// checks below do that job instead. Characters are compared exactly as
// they arrive -- case, spaces and punctuation all count.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Scratch space for the radii, grown on demand and reused line after line
// so a file of twenty thousand short lines allocates almost nothing.
let oddReach = new Int32Array(8192);
let evenReach = new Int32Array(8192);

function ensureRoom(n) {
  if (oddReach.length >= n) return;
  let size = oddReach.length;
  while (size < n) size *= 2;
  oddReach = new Int32Array(size);
  evenReach = new Int32Array(size);
}

// Longest palindromic run inside bytes[start .. end). Working on the raw
// bytes is exact here because the input is printable ASCII: one byte is
// one character, and byte equality is character equality.
function longestInLine(bytes, start, end) {
  const n = end - start;
  if (n <= 1) return n;
  ensureRoom(n);
  let best = 1;

  // Odd lengths: oddReach[i] counts the characters from the centre i
  // out to one edge, centre included, so the palindrome spans
  // 2 * oddReach[i] - 1 characters.
  let edge = 0;   // first index past the furthest reach seen so far
  let pivot = 0;  // centre that produced that reach
  for (let i = 0; i < n; i++) {
    let reach = 1;
    if (i < edge) {
      const mirror = 2 * pivot - i;
      const roomLeft = edge - i;
      reach = oddReach[mirror] < roomLeft ? oddReach[mirror] : roomLeft;
    }
    while (
      i - reach >= 0 &&
      i + reach < n &&
      bytes[start + i - reach] === bytes[start + i + reach]
    ) {
      reach++;
    }
    oddReach[i] = reach;
    if (i + reach > edge) {
      edge = i + reach;
      pivot = i;
    }
    const span = 2 * reach - 1;
    if (span > best) best = span;
    if (best === n) return best; // cannot beat the whole line
  }

  // Even lengths: evenReach[i] is the half-length of the palindrome
  // centred between i - 1 and i, so it spans 2 * evenReach[i] characters.
  edge = 0;
  pivot = 0;
  for (let i = 0; i < n; i++) {
    let reach = 0;
    if (i < edge) {
      const mirror = 2 * pivot - i;
      const roomLeft = edge - i;
      reach = evenReach[mirror] < roomLeft ? evenReach[mirror] : roomLeft;
    }
    while (
      i - reach - 1 >= 0 &&
      i + reach < n &&
      bytes[start + i - reach - 1] === bytes[start + i + reach]
    ) {
      reach++;
    }
    evenReach[i] = reach;
    if (i + reach > edge) {
      edge = i + reach;
      pivot = i;
    }
    const span = 2 * reach;
    if (span > best) best = span;
    if (best === n) return best;
  }

  return best;
}

// Turn the whole input file into the answer text. Lines end at LF; the
// empty piece after a final LF is not another line, while empty lines
// inside the file are real lines whose answer is 0. A CR just before an
// LF (or at the very end) is treated as part of the line ending, and a
// leading byte-order mark is skipped, so neither can masquerade as a
// character of the first or last line.
function solve(bytes) {
  let pos = 0;
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    pos = 3;
  }
  const answers = [];
  let lineStart = pos;
  for (let i = pos; i < bytes.length; i++) {
    if (bytes[i] !== 10) continue; // not LF
    let lineEnd = i;
    if (lineEnd > lineStart && bytes[lineEnd - 1] === 13) lineEnd--; // CRLF
    answers.push(longestInLine(bytes, lineStart, lineEnd));
    lineStart = i + 1;
  }
  // Whatever follows the last LF is a final line only when something is
  // actually there; an empty remainder means the file simply ended.
  if (lineStart < bytes.length) {
    let lineEnd = bytes.length;
    if (lineEnd > lineStart && bytes[lineEnd - 1] === 13) lineEnd--;
    answers.push(longestInLine(bytes, lineStart, lineEnd));
  }
  return answers.length === 0 ? "" : answers.join("\n") + "\n";
}

function main() {
  // The grader mounts the case at /input and collects /output; a local
  // grade run instead names those directories through the environment.
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  if (existsSync(inputDir)) {
    const names = readdirSync(inputDir).filter((name) => name.endsWith(".in"));
    if (names.length > 0) {
      names.sort();
      mkdirSync(outputDir, { recursive: true });
      for (const name of names) {
        const data = readFileSync(join(inputDir, name));
        const outName = name.slice(0, -".in".length) + ".out";
        writeFileSync(join(outputDir, outName), solve(data));
      }
      return;
    }
  }
  // No grader directory: behave like the brief's stdin/stdout program.
  const data = readFileSync(0);
  process.stdout.write(solve(data));
}

main();
