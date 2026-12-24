// Caught red-pawed: one square picture of a guilty dog beside a ruined
// Christmas dinner. Ships the generated illustration in assets/ and hands
// it in as entry.png (the file holds JPEG bytes, which the gate accepts).

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const asset = join(here, 'assets', 'guilty-dog.jpg');

const bytes = readFileSync(asset);
if (bytes.length > 1048576) throw new Error(`picture too large: ${bytes.length} bytes, gate is 1 MiB`);
if (bytes.length < 20000) throw new Error('picture suspiciously small; the gag needs detail');
if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('picture is not a whole JPEG');
// JPEG start-of-frame check for 1024x1024.
let dims: [number, number] | null = null;
for (let i = 2; i + 9 < bytes.length; ) {
  if (bytes[i] !== 0xff) break;
  const marker = bytes[i + 1];
  const len = bytes.readUInt16BE(i + 2);
  if (marker >= 0xc0 && marker <= 0xc3) {
    dims = [bytes.readUInt16BE(i + 7), bytes.readUInt16BE(i + 5)];
    break;
  }
  i += 2 + len;
}
if (!dims) throw new Error('could not read JPEG dimensions');
if (dims[0] !== 1024 || dims[1] !== 1024) throw new Error(`picture is ${dims[0]}x${dims[1]}, gate is 1024x1024`);

if (bytes[bytes.length - 2] !== 0xff || bytes[bytes.length - 1] !== 0xd9) throw new Error('picture JPEG is truncated');

const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(out, { recursive: true });
copyFileSync(asset, join(out, 'entry.png'));
console.log(`guilty dog handed in (${statSync(asset).size} bytes, ${dims[0]}x${dims[1]}):`);
console.log('he has never seen that turkey before in his life');
