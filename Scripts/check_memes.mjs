// Asks memegen.link for every meme in web/src/fun/pack once and lists the ones that fail.
// Usage: node Scripts/check_memes.mjs [folder to save the images in] [pack letters, such as e]
import { mkdirSync, writeFileSync } from 'node:fs';
import { memeUrl } from '../web/src/fun/meme-url.js';
const pack = (await Promise.all((process.argv[3] ?? 'abcde').split('').map((k) => import(`../web/src/fun/pack/${k}.js`)))).flatMap((m) => m.default);
const dir = process.argv[2];
if (dir) mkdirSync(dir, { recursive: true });
const values = { sec: 7, left: 4, streak: 6, pct: 73 };
const failed = [];
let next = 0;
await Promise.all(Array.from({ length: 10 }, async () => {
  while (next < pack.length) {
    const i = next++;
    try {
      const res = await fetch(memeUrl(pack[i], values), { signal: AbortSignal.timeout(20_000) });
      const body = Buffer.from(await res.arrayBuffer());
      if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) failed.push(`${i} ${res.status} ${pack[i].t} ${pack[i].text.join(' | ')}`);
      else if (dir) writeFileSync(`${dir}/${String(i).padStart(3, '0')}.jpg`, body);
    } catch (e) {
      failed.push(`${i} ${e.name} ${pack[i].t}`);
    }
  }
}));
console.log(`${pack.length} memes, ${failed.length} failed`);
if (failed.length) { console.error(failed.join('\n')); process.exit(1); }
