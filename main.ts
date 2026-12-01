// Entry for make.fun's "Send X to @hammsyyh_" bounty (program/v1, Node 22,
// standard library only): it copies POST.json from the repository root to
// /output/POST.json, where the gate reads it. That is all the program has to
// do. The entry is the post itself: a short video about following @hammsyyh_
// for AI agents, Web3 and crypto insights, posted natively on X from a public
// account with the text the rules ask for. POST.json names the post, and the
// house reads the post's counts from X. Nothing this program writes about
// the post is scored.
//
// POST.json still holds the kit placeholder until the post is up: replace it
// with the real post address (https://x.com/<handle>/status/<id>) before
// submitting. This program refuses to copy a placeholder-shaped URL, so a
// forgotten placeholder fails loudly instead of submitting an invalid entry.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// A post address is https://x.com/<handle>/status/<digits> (or the same on
// twitter.com, with www./mobile. in front, or /i/web/status/<digits>).
const POST_URL_RE = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/(i\/web\/status\/)?[A-Za-z0-9_]+\/status\/\d+$/;

function isPostUrl(value: string): boolean {
  return POST_URL_RE.test(value);
}

const postPath = join(BOT_DIR, 'POST.json');
const raw = readFileSync(postPath, 'utf8');
let post: unknown;
try {
  post = JSON.parse(raw);
} catch (err) {
  console.error(`POST.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof post !== 'object' || post === null || typeof (post as { url?: unknown }).url !== 'string') {
  console.error('POST.json must be a JSON object with a string "url" field.');
  process.exit(1);
}

const url = (post as { url: string }).url;
if (url.includes('<handle>') || url.includes('<id>')) {
  console.error('POST.json still holds the placeholder URL; replace it with the real post address first.');
  process.exit(1);
}
if (!isPostUrl(url)) {
  console.error(`POST.json url is not an X post address: ${url}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'POST.json');
copyFileSync(postPath, outPath);
// Read-back check: the gate reads /output/POST.json, so confirm the copy
// landed byte for byte before reporting success.
if (readFileSync(outPath, 'utf8') !== raw) {
  console.error('POST.json copy does not match the repository file.');
  process.exit(1);
}
console.log(`POST.json copied to ${OUTPUT_DIR} (post: ${url})`);
