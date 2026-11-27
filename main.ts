// PricePulse — a Black Friday deal finder for black-friday-deal-finder-01 (Node 22+,
// standard library only). The site lives in app/ beside this file: plain static
// files (index.html, CSS, ES modules, its own deal data), no build step, nothing
// loaded over the network; each deal links out to its store. screenshots/ holds
// real renders of the site in a browser. This program hands the entry in: it
// checks the pieces are all there and within the gate's caps, copies app/ and
// screenshots/ to /output, and writes /output/dossier.json with the vendored
// make.fun library. Leave vendor/makefun-frontend.ts exactly as the kit shipped
// it: the scorer rebuilds the dossier with its own copy and compares byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function sizeOf(path: string): number {
  return statSync(path).size;
}

// Short side of a PNG or JPEG image, read from its own header bytes. JPEG:
// walk the markers from SOI, skipping fill bytes and stuffed 0xFF00 sequences;
// standalone markers (RSTn, TEM, SOI/EOI) carry no length field and are
// skipped without reading one. PNG: width/height are the first 8 bytes of IHDR.
function imageShortSide(path: string): number {
  const buf = readFileSync(path);
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return Math.min(buf.readUInt32BE(16), buf.readUInt32BE(20));
  }
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let pos = 2;
    while (pos + 1 < buf.length) {
      if (buf[pos] !== 0xff) { pos += 1; continue; }
      let marker = buf[pos + 1];
      while (marker === 0xff) { pos += 1; marker = buf[pos + 1]; }
      if (marker === 0x00) { pos += 2; continue; } // stuffed 0xFF00: a literal 0xFF data byte
      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
        pos += 2; // standalone marker: no length field
        continue;
      }
      if (pos + 4 > buf.length) break;
      const length = buf.readUInt16BE(pos + 2);
      if (length < 2 || pos + 2 + length > buf.length) break;
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        const height = buf.readUInt16BE(pos + 5);
        const width = buf.readUInt16BE(pos + 7);
        return Math.min(width, height);
      }
      pos += 2 + length;
    }
  }
  fail(`cannot read dimensions of screenshot: ${path}`);
}

function checkShots(dir: string): void {
  if (!existsSync(dir)) fail('screenshots/ is missing');
  const shots = readdirSync(dir).filter((name) => !name.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) fail(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
  for (const name of shots) {
    if (!/^[A-Za-z0-9._-]{1,128}$/.test(name) || name.startsWith('-')) fail(`bad screenshot name: ${name}`);
    const bytes = sizeOf(join(dir, name));
    if (bytes > 262144) fail(`screenshot over 256 KiB: ${name} (${bytes} bytes)`);
    if (!/\.(png|jpe?g)$/i.test(name)) fail(`screenshot is not a PNG or JPEG: ${name}`);
  }
  // The rules let one screenshot show the site at a phone's size, its short
  // side at least 360 pixels, so at least one shot must clear that bar.
  const sides = shots.map((name) => imageShortSide(join(dir, name)));
  if (!sides.some((side) => side >= 360)) fail('no screenshot has a short side of at least 360px (phone-size shot)');
}

function checkApp(dir: string): void {
  if (!existsSync(join(dir, 'index.html'))) fail('app/index.html is missing');
  if (sizeOf(join(dir, 'index.html')) > 1048576) fail('app/index.html is over 1 MiB');
  let entries = 0;
  let bytes = 0;
  const walk = (d: string): void => {
    for (const name of readdirSync(d)) {
      const path = join(d, name);
      const stat = statSync(path);
      entries += 1;
      if (!stat.isDirectory()) bytes += stat.size;
      if (stat.isDirectory()) walk(path);
    }
  };
  walk(dir);
  if (entries > 993) fail(`app/ has ${entries} files and directories, over the 993 cap`);
  if (bytes > 16777216) fail(`app/ is ${bytes} bytes, over the 16 MiB cap`);
}

checkApp(join(here, 'app'));
checkShots(join(here, 'screenshots'));

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes;
// the others refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files and directories in app/ or 16 MiB of app files).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log('main.ts: wrote /output (app + screenshots + dossier.json)');
