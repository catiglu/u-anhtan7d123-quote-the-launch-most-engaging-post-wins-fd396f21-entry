// Entry for the make.fun bounty "Quote the Launch: Most Engaging Post Wins"
// (u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21), Node 22,
// standard library only.
//
// The entry is the X post itself: the agent makes a picture or short video about
// the sponsor's launch post, it is posted on X from a public account with the
// text the rules ask for (#LaunchPost + a make.fun play code), and POST.json at
// the repository root names that post. This program's only job is to hand that
// address to the grader: it copies POST.json from the repository root to the
// output directory, where the gate reads it.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The address the house reads: https://x.com/<handle>/status/<id>, the id digits
// only (twitter.com, www./mobile. and /i/web/status/<id> read the same).
const POST_URL = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/(status|i\/web\/status)\/\d+$/;

mkdirSync(OUTPUT_DIR, { recursive: true });

const src = join(BOT_DIR, 'POST.json');
let parsed: { url?: unknown } = {};
try {
  parsed = JSON.parse(readFileSync(src, 'utf8'));
} catch (err) {
  console.error(`POST.json at ${src} is not readable JSON: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof parsed.url !== 'string' || !POST_URL.test(parsed.url)) {
  // Still hand the file in: the house reads it and reports the problem, and a
  // post that is mended only needs a new address submitted.
  console.warn(`warning: POST.json's url is not an X post address yet: ${JSON.stringify(parsed.url)}`);
}

try {
  copyFileSync(src, join(OUTPUT_DIR, 'POST.json'));
  console.log(`POST.json copied to ${join(OUTPUT_DIR, 'POST.json')}`);
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
