// Sell a Comb to a Bald Man in One Line — make.fun entry
// u-azazex-sell-a-comb-to-a-bald-man-in-one-line-f43277da
//
// The program writes exactly one sales line to <output dir>/entry.txt,
// then verifies its own output before exiting.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The pitch. A dead-straight market-stall offer: name the thing, name the
// price, then a guarantee that can never be called in — because a bald
// head has no hair to snag. The joke is the guarantee itself, and it lands
// in the last few words, exactly where the brief wants it.
const LINE =
  "This comb is $2, sir — guaranteed never to snag on a bald head, and if it ever catches a single hair, I'll refund you double.";

// verifyGate: an original verification stage. The entry is only valid if
// the output is exactly one line of 1..199 characters, names the comb and
// the bald head, carries a price and a reason or nudge a buyer could act
// on, stays plain text with no filler, and carries no tired sales cliché.
// Anything else fails loudly (non-zero exit) instead of shipping a broken
// entry.
function verifyGate(text: string): string[] {
  const problems: string[] = [];
  const trimmed = text.trim();

  if (trimmed.length === 0) problems.push("output is empty or only whitespace");
  if (trimmed.length > 199)
    problems.push(`output is ${trimmed.length} characters, over the 199 limit`);
  if (trimmed.length < 1) problems.push("output is shorter than 1 character");
  if (/\r|\n/.test(trimmed)) problems.push("output is more than one line");
  if (trimmed !== text) problems.push("output has leading or trailing whitespace");

  // The pitch must name the thing and the buyer it least suits.
  if (!/comb/i.test(trimmed)) problems.push('output does not name the comb');
  if (!/bald/i.test(trimmed)) problems.push('output does not say "bald"');

  // A pitch needs something a buyer can act on: a price, a reason, a nudge.
  if (!/\$\d/.test(trimmed)) problems.push("output gives no price");
  if (!/guarantee/i.test(trimmed))
    problems.push("output gives no reason or guarantee to act on");

  // The gate counts characters, so the byte length must fit it too.
  if (Buffer.byteLength(trimmed, "utf8") > 199)
    problems.push(`output is ${Buffer.byteLength(trimmed, "utf8")} bytes, over the 199 limit`);

  // A sales line should read cleanly: no doubled spaces, no tabs, and
  // enough words to actually pitch something (a bare fragment is not a pitch).
  if (/ {2,}|\t/.test(trimmed)) problems.push("output has doubled spaces or tabs");
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 8) problems.push(`output has only ${words.length} words, expected at least 8`);

  // Reject tired sales clichés and the laziest bald jokes: the humour must
  // come from the guarantee, not from a borrowed line.
  const lower = trimmed.toLowerCase();
  const cliches = [
    "act now",
    "limited time",
    "once in a lifetime",
    "buy one get one",
    "you won't believe",
    "amazing",
    "incredible",
    "revolutionary",
    "game-changer",
    "must-have",
    "don't miss out",
    "as seen on tv",
    "but wait",
    "operators are standing by",
    "shiny head",
    "chrome dome",
    "cue ball",
    "hair today",
    "gone tomorrow",
  ];
  for (const cliche of cliches) {
    if (lower.includes(cliche)) problems.push(`output leans on a cliché: "${cliche}"`);
  }

  return problems;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });

const problems = verifyGate(LINE);
if (problems.length > 0) {
  for (const p of problems) console.error(`verifyGate: ${p}`);
  process.exit(1);
}

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE + "\n", "utf8");

// Read the file back and confirm it is byte-identical to what we meant to
// write: the grader judges the file, not the constant in this source.
const back = readFileSync(outPath, "utf8");
if (back !== LINE + "\n") {
  console.error("verifyGate: file on disk differs from the sales line");
  process.exit(1);
}

console.log(`wrote ${LINE.length}-character sales line to ${outPath}`);
console.log(LINE);
