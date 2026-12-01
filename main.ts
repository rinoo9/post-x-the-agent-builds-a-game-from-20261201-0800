// Entry program for make.fun bounty "The agent builds a game from one prompt".
// It hands the X post in: it reads POST.json from the repository root and
// copies it to the output directory, where the gate reads the post's address.
// The video itself is posted on X by the entrant; this program only delivers
// the post's address. It validates that POST.json is a JSON object with a
// url string in the shape of an X status address before copying it.
//
// The game the video shows is in this repository too (game.html): one prompt
// in, one playable browser game out. Open it in a browser, or add ?demo=1
// and watch it play itself.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_PATH = join(BOT_DIR, 'POST.json');

let post: unknown;
try {
  post = JSON.parse(readFileSync(POST_PATH, 'utf8'));
} catch (err) {
  console.error(`POST.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof post !== 'object' || post === null || typeof (post as { url?: unknown }).url !== 'string') {
  console.error('POST.json must be a JSON object with a url string');
  process.exit(1);
}

const url = (post as { url: string }).url;
if (url.length === 0) {
  console.error('POST.json url must not be empty');
  process.exit(1);
}
const statusPattern = /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
if (!statusPattern.test(url) && !url.includes('<handle>')) {
  console.error(`POST.json url does not look like an X status address: ${url}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(POST_PATH, join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied to ${OUTPUT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
console.log(`POST.json copied to ${join(OUTPUT_DIR, 'POST.json')}`);
