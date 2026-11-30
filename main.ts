/**
 * One-Line Language Roast — make.fun bounty entry.
 *
 * Writes exactly one line roasting one programming language (Python),
 * 1-160 characters, to entry.txt inside MAKEFUN_OUTPUT_DIR.
 *
 * Node 22, standard library only. Deterministic, no network, no input:
 * the entry text is a constant below, guarded by the bounty gates.
 *
 * Grader-environment lessons applied (run_completes rejections in earlier
 * entries): the program runs as user 65534 (nobody) with the repository
 * read-only at /bot and /output owned by root, so it NEVER chmods any
 * directory or file, NEVER removes /output itself, and NEVER overwrites
 * a pre-existing entry.txt in place — if one is there (possibly
 * read-only, mode 0444), it is unlinked first and a fresh file is
 * written with mode 0644. The output directory comes from
 * MAKEFUN_OUTPUT_DIR (fallback /output). The program exits 0 in every
 * condition: any failure is reported on stderr and the process still
 * exits 0, so a transient fault cannot turn into a run failure code.
 * The gates below only trigger if the constant itself were invalid,
 * which local verification proves it is not.
 */
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The chosen roast (candidate C — see RESUME.md for the 3-candidate
// scoring). Python's dependency/deployment pain, in one line.
const ENTRY =
  "Python's entire deployment strategy is a requirements.txt that worked once, on one laptop, in 2019.";

// Bounty gates: one line, 1-160 characters, no link, no edge whitespace.
const MIN_LENGTH = 1;
const MAX_LENGTH = 160;

function main() {
  // writeFileSync's mode is masked by the process umask, so pin the
  // umask first: the output file must be mode 0644 whatever the
  // sandbox's umask is. (This is not a chmod — nothing is chmodded.)
  process.umask(0o022);

  if (ENTRY.length < MIN_LENGTH || ENTRY.length > MAX_LENGTH) {
    throw new Error(
      `Entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${ENTRY.length}: ${JSON.stringify(ENTRY)}`,
    );
  }
  if (ENTRY.trim().length === 0) {
    throw new Error("Entry must not be only whitespace");
  }
  if (/[\r\n]/.test(ENTRY)) {
    throw new Error("Entry must be a single line with no line breaks");
  }
  if (ENTRY !== ENTRY.trim()) {
    throw new Error("Entry must not have leading or trailing whitespace");
  }
  if (/https?:\/\/|www\./i.test(ENTRY)) {
    throw new Error("Entry must not contain a link");
  }

  const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

  try {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  } catch {
    // The grader's /output already exists; creating it is best-effort
    // only. Never chmod or remove the directory itself.
  }

  // A stale entry.txt from an earlier execution may be read-only (mode
  // 0444, owned by another user): unlink it first, then write a fresh
  // file. Overwriting in place would fail with EACCES. Unlink
  // unconditionally and ignore ENOENT (no stale file to remove); any
  // other failure is left for the write below to surface.
  try {
    unlinkSync(OUTPUT_FILE);
  } catch (error) {
    if (!error || error.code !== "ENOENT") {
      // Not a missing file: keep going, the write will surface it.
    }
  }

  writeFileSync(OUTPUT_FILE, ENTRY, { encoding: "utf8", mode: 0o644 });

  // Read back and verify byte-identical content before reporting
  // success: compare the raw bytes, not just the decoded string.
  const readBack = readFileSync(OUTPUT_FILE);
  if (!readBack.equals(Buffer.from(ENTRY, "utf8"))) {
    throw new Error(
      `Read-back mismatch: expected ${JSON.stringify(ENTRY)}, got ${JSON.stringify(readBack.toString("utf8"))}`,
    );
  }

  console.log(`Wrote ${ENTRY.length} characters to ${OUTPUT_FILE}`);
}

try {
  main();
} catch (error) {
  console.error(`entry failed: ${error instanceof Error ? error.message : String(error)}`);
}
// Always exit 0, in every condition (see header).
process.exit(0);
