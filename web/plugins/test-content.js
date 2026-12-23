import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse } from 'smol-toml';
import { checkMath } from './check-math.js';
import { readTests } from './read-tests.js';

const testsDir = resolve('web/public/tests');
const memesDir = resolve('web/public/memes');
const MEDIA = /\.(png|jpe?g|webp|avif|gif|mp4|webm)$/i;

/** Media dropped in public/memes/<lang>/. Optional captions.toml: "file.gif" = { caption = "...", moods = ["wrong"] } */
function readMemes() {
  return ['vi', 'en'].flatMap((lang) => {
    const dir = join(memesDir, lang);
    if (!existsSync(dir)) return [];
    const notes = existsSync(join(dir, 'captions.toml')) ? parse(readFileSync(join(dir, 'captions.toml'), 'utf8')) : {};
    return readdirSync(dir).filter((f) => MEDIA.test(f)).map((f) => ({ lang, file: `memes/${lang}/${f}`, caption: notes[f]?.caption ?? '', moods: notes[f]?.moods ?? null }));
  });
}

/** virtual:catalog, virtual:memes, virtual:loaders (slug -> lazy test) and virtual:test/<slug> */
export function testContent() {
  const read = (ctx) => {
    const data = readTests(testsDir);
    data.errors.push(...checkMath(data.tests));
    if (data.errors.length) ctx.error(`Test content has ${data.errors.length} error(s):\n- ${data.errors.join('\n- ')}`);
    return data;
  };
  return {
    name: 'test-content',
    resolveId: (id) => (id.startsWith('virtual:') ? `\0${id}` : null),
    load(id) {
      if (!id.startsWith('\0virtual:')) return null;
      const name = id.slice(9);
      if (name === 'catalog') return `export default ${JSON.stringify(read(this).catalog)}`;
      if (name === 'memes') return `export default ${JSON.stringify(readMemes())}`;
      if (name === 'loaders') return `export default {${Object.keys(read(this).tests).map((s) => `${JSON.stringify(s)}: () => import('virtual:test/${s}')`).join(',')}}`;
      if (name.startsWith('test/')) return `export default ${JSON.stringify(read(this).tests[name.slice(5)])}`;
      return null;
    },
    configureServer(server) {
      server.watcher.add([testsDir, memesDir]);
      const refresh = (file) => {
        if (!resolve(file).startsWith(testsDir) && !resolve(file).startsWith(memesDir)) return;
        for (const m of server.moduleGraph.idToModuleMap.values()) if (m.id?.startsWith('\0virtual:')) server.moduleGraph.invalidateModule(m);
        server.ws.send({ type: 'full-reload' });
      };
      for (const e of ['add', 'change', 'unlink']) server.watcher.on(e, refresh);
    },
  };
}
