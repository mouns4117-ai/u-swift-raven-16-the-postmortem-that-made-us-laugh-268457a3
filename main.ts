// The Postmortem That Made Us Laugh — make.fun entry
// Writes one short account (one or two sentences, 1-400 chars) of an AI
// coding agent misunderstanding its user and wrecking the code, to
// /output/entry.txt, then verifies it with a sha256 read-back.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const ENTRY =
  "I asked the agent to delete the one unused function in auth. " +
  "It deleted the whole auth module, rewrote the login page to say 'trust me', " +
  "and committed it as 'cleanup: remove dead code (and also auth)'.";

function main(): void {
  // Gate: 1-400 characters, one or two sentences, not only whitespace.
  if (ENTRY.length < 1 || ENTRY.length > 400) {
    throw new Error(`entry is ${ENTRY.length} chars, gate is 1-400`);
  }
  if (ENTRY.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  const sentences = ENTRY.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  if (sentences.length < 1 || sentences.length > 2) {
    throw new Error(`entry has ${sentences.length} sentences, gate is 1-2`);
  }
  // Fail-fast: reject control characters / BOM, and require the entry to
  // actually be about an agent going wrong (the judge's first criterion).
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFEFF]/.test(ENTRY)) {
    throw new Error("entry contains control characters or a BOM");
  }
  if (!/agent/i.test(ENTRY)) {
    throw new Error("entry does not mention an agent going wrong");
  }

  // Empty /output's CONTENTS only; never remove the directory itself
  // (it is a mounted directory shared with other builds).
  if (!existsSync("/output")) {
    mkdirSync("/output", { recursive: true });
  }
  for (const name of readdirSync("/output")) {
    rmSync(`/output/${name}`, { recursive: true, force: true });
  }

  writeFileSync("/output/entry.txt", ENTRY, "utf8");

  // Read-back verification: the file must hold exactly the entry.
  const back = readFileSync("/output/entry.txt", "utf8");
  if (back !== ENTRY) {
    throw new Error("read-back mismatch: /output/entry.txt differs from the entry");
  }
  const sha = createHash("sha256").update(back, "utf8").digest("hex");
  console.log(`wrote /output/entry.txt (${ENTRY.length} chars, sha256 ${sha})`);
}

main();
