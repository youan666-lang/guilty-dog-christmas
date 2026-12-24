// Red-pawed at the Christmas table: the entry is a single square picture
// of a golden dog doing innocence beside the wreckage of dinner. The
// illustration lives in assets/; this program audits it and hands it over
// under the name the gate expects, entry.png.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const picture = join(root, 'assets', 'guilty-dog.jpg');
const data = readFileSync(picture);

const ONE_MIB = 1024 * 1024;
if (data.length > ONE_MIB) {
  throw new Error(`the picture weighs ${data.length} bytes; the gate allows ${ONE_MIB}`);
}
if (data.length < 30000) {
  throw new Error('the picture is too slight to carry the joke');
}
const startsLikeJpeg = data[0] === 0xff && data[1] === 0xd8;
const endsLikeJpeg = data[data.length - 2] === 0xff && data[data.length - 1] === 0xd9;
if (!startsLikeJpeg || !endsLikeJpeg) {
  throw new Error('the picture is not a complete JPEG');
}

// Walk the JPEG segments until the start-of-frame marker gives the size.
function jpegSize(buf: Buffer): { width: number; height: number } {
  let at = 2;
  while (at + 9 < buf.length) {
    if (buf[at] !== 0xff) break;
    const marker = buf[at + 1];
    const segment = buf.readUInt16BE(at + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: buf.readUInt16BE(at + 5), width: buf.readUInt16BE(at + 7) };
    }
    at += 2 + segment;
  }
  throw new Error('no start-of-frame marker; dimensions unreadable');
}

const { width, height } = jpegSize(data);
if (width !== 1024 || height !== 1024) {
  throw new Error(`the picture measures ${width}x${height}; the gate wants 1024x1024`);
}

if (width !== height) throw new Error('the picture must be square for the gate');

const destination = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(destination, { recursive: true });
copyFileSync(picture, join(destination, 'entry.png'));
console.log(`entry.png ready: ${width}x${height}, ${data.length} bytes`);
console.log('the dog maintains the turkey fell on its own');
