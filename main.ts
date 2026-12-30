// Boost X entry program, written for the 2026-12-29 daily round.
// The real entry is the four quote posts listed in POSTS.json; this
// program's only job is to hand that list to the grader unchanged.
// It reads POSTS.json from the bot directory, sanity-checks the shape
// (a non-empty posts array of x.com status URLs, at most four), then
// writes the same JSON into the output directory and exits 0.
// Any problem exits 1 with the reason on stderr, so a broken list
// fails loudly here instead of silently at grading time.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const statusUrl = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function fail(reason: string): never {
  console.error(`POSTS.json rejected: ${reason}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
} catch (err) {
  fail(`cannot read it from ${botDir}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw!);
} catch {
  fail('it is not valid JSON');
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0) {
  fail('expected a non-empty "posts" array');
}
if (posts.length > 4) {
  fail(`at most 4 posts may be entered, got ${posts.length}`);
}
for (const post of posts) {
  if (typeof post !== 'string' || !statusUrl.test(post)) {
    fail(`not an x.com status URL: ${String(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  fail('the same post is listed twice');
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), JSON.stringify({ posts }) + '\n');
console.log(`entered ${posts.length} post(s) from ${botDir}`);
