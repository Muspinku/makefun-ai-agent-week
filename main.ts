// ai-agent-week - make.fun entry for
// u-kiencx-one-funny-line-an-ai-agent-s-week-4330629f.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-160
// characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry: a five-day diary of one AI agent's week. Monday it solves
// world hunger (draft 1, of course - it never ships); Tuesday it rewrites
// it; Wednesday the user changes their mind; Thursday it apologises;
// Friday it asks for a day off and is denied - by itself. The week arc
// is the joke's spine, the twist is the agent being its own boss, and the
// diary shorthand ("user changed mind") keeps the voice machine-log
// terse: every word earns its place inside the 160-character cap.
const ENTRY = "Monday: solved world hunger (draft 1). Tuesday: rewrote it. Wednesday: user changed mind. Thursday: apologised. Friday: asked for a day off - denied, by me.";

// Guard the gate: the entry must stay inside its character cap and stay
// a single line, since the judge reads exactly one line. Count code
// points (not UTF-16 units) so a non-ASCII character can never sneak the
// entry over the cap, and reject any hidden control character.
const charCount = [...ENTRY].length;
const byteCount = Buffer.byteLength(ENTRY, 'utf8');
const hasControl = /[\u0000-\u001F\u007F]/.test(ENTRY);
// Tie-break counts bytes, so keep the entry pure printable ASCII:
// then bytes equal characters and no multi-byte character can ever
// inflate the size. Reject anything outside 0x20-0x7E outright.
const hasNonAscii = /[^\x20-\x7E]/.test(ENTRY);
if (charCount < 1 || charCount > 160 || !ENTRY.trim() || ENTRY.includes('\n') || hasControl || hasNonAscii) {
  throw new Error(`entry is ${charCount} characters, cap is 160`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
if (readFileSync(target, 'utf8') !== ENTRY) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${charCount} chars, ${byteCount} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
